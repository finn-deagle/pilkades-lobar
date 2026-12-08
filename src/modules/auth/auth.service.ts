import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  getSystemScheduleContext,
  hasActiveOperatorSession,
  requireAdminSession,
  requireLeaderSession,
  requireOperatorSession,
} from '@/lib/auth/guards';
import { signLeaderSession } from '@/lib/auth/leader-session';
import {
  OPERATOR_SESSION_TTL_SECONDS,
  signOperatorSession,
} from '@/lib/auth/operator-session';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { recordAuditLog } from '@/modules/audit/audit.service';
import type { AdminLoginDTO, OperatorLoginDTO } from '@/modules/auth/auth.dto';
import type { ApiErrorCode, ScheduleStatus } from '@/shared/types/api';
import type { AdminProfileRow, OperatorRow } from '@/shared/types/database';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ApiErrorCode; message: string; status: number };

export async function loginAdmin(
  dto: AdminLoginDTO,
  ipAddress: string | null,
): Promise<ServiceResult<{ admin_id: string; full_name: string }>> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: dto.email,
    password: dto.password,
  });

  if (error || !data.user) {
    await recordAuditLog({
      actorType: 'SYSTEM',
      actorName: dto.email,
      action: 'ADMIN_LOGIN_FAILED',
      entityType: 'admin_profiles',
      payload: { email: dto.email },
      ipAddress,
    });
    return {
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Email atau kata sandi Admin salah.',
      status: 401,
    };
  }

  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from('admin_profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle<AdminProfileRow>();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    await recordAuditLog({
      actorType: 'SYSTEM',
      actorId: data.user.id,
      actorName: dto.email,
      action: 'ADMIN_LOGIN_FORBIDDEN',
      entityType: 'admin_profiles',
      entityId: data.user.id,
      ipAddress,
    });
    return {
      ok: false,
      code: 'FORBIDDEN',
      message: 'Akun Anda belum terdaftar atau tidak aktif sebagai Admin Pilkades.',
      status: 403,
    };
  }

  await recordAuditLog({
    actorType: 'ADMIN',
    actorId: profile.id,
    actorName: profile.full_name,
    action: 'ADMIN_LOGIN_SUCCESS',
    entityType: 'admin_profiles',
    entityId: profile.id,
    ipAddress,
  });

  return {
    ok: true,
    data: {
      admin_id: profile.id,
      full_name: profile.full_name,
    },
  };
}

export async function logoutAdmin(ipAddress: string | null): Promise<void> {
  const adminCheck = await requireAdminSession();
  const supabase = await createClient();
  await supabase.auth.signOut();

  if (adminCheck.ok) {
    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: adminCheck.admin.id,
      actorName: adminCheck.admin.full_name,
      action: 'ADMIN_LOGOUT',
      entityType: 'admin_profiles',
      entityId: adminCheck.admin.id,
      ipAddress,
    });
  }
}

export async function loginOperator(
  dto: OperatorLoginDTO,
  ipAddress: string | null,
): Promise<
  ServiceResult<{
    token: string;
    operator_id: string;
    full_name: string;
    village_id: string | null;
    tps_number: number | null;
    schedule_status: ScheduleStatus;
  }>
> {
  const { operator_auth_mode, schedule } = await getSystemScheduleContext();

  if (operator_auth_mode !== 'ALL' && operator_auth_mode !== dto.mode) {
    return {
      ok: false,
      code: 'INVALID_AUTH_MODE',
      message: `Mode masuk ${dto.mode} sedang dinonaktifkan oleh Admin. Mode aktif saat ini: ${operator_auth_mode}.`,
      status: 403,
    };
  }

  const adminClient = createAdminClient();
  let operatorQuery = adminClient.from('operators').select('*');

  if (dto.mode === 'PASSWORD') {
    operatorQuery = operatorQuery.eq('username', dto.username.toLowerCase());
  } else if (dto.mode === 'PIN') {
    operatorQuery = operatorQuery.eq('operator_code', dto.operator_code.toUpperCase());
  } else {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    operatorQuery = operatorQuery.eq('magic_token_hash', tokenHash);
  }

  const { data: op, error: opErr } = await operatorQuery.maybeSingle<OperatorRow>();

  if (opErr || !op || !op.is_active) {
    await recordAuditLog({
      actorType: 'SYSTEM',
      actorName:
        dto.mode === 'PASSWORD'
          ? dto.username
          : dto.mode === 'PIN'
            ? dto.operator_code
            : 'magic-link-visitor',
      action: 'OPERATOR_LOGIN_FAILED',
      entityType: 'operators',
      payload: { mode: dto.mode, reason: 'not_found_or_inactive' },
      ipAddress,
    });
    return {
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Kredensial Operator tidak valid atau akun dinonaktifkan.',
      status: 401,
    };
  }

  if (op.locked_until && new Date(op.locked_until).getTime() > Date.now()) {
    return {
      ok: false,
      code: 'ACCOUNT_LOCKED',
      message: 'Terlalu banyak percobaan masuk gagal. Silakan tunggu 15 menit atau hubungi Admin.',
      status: 429,
    };
  }

  let isCredentialValid = false;
  if (dto.mode === 'PASSWORD') {
    isCredentialValid = Boolean(op.password_hash) && (await bcrypt.compare(dto.password, op.password_hash!));
  } else if (dto.mode === 'PIN') {
    isCredentialValid = Boolean(op.pin_hash) && (await bcrypt.compare(dto.pin, op.pin_hash!));
  } else {
    isCredentialValid = Boolean(op.magic_token_hash);
  }

  if (!isCredentialValid) {
    const nextAttempts = op.failed_attempts + 1;
    const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
      : null;

    await adminClient
      .from('operators')
      .update({
        failed_attempts: nextAttempts,
        locked_until: lockedUntil,
      })
      .eq('id', op.id);

    await recordAuditLog({
      actorType: 'OPERATOR',
      actorId: op.id,
      actorName: op.full_name,
      action: shouldLock ? 'OPERATOR_ACCOUNT_LOCKED' : 'OPERATOR_LOGIN_FAILED',
      entityType: 'operators',
      entityId: op.id,
      payload: { mode: dto.mode, failed_attempts: nextAttempts },
      ipAddress,
    });

    if (shouldLock) {
      return {
        ok: false,
        code: 'ACCOUNT_LOCKED',
        message: 'Akun dikunci sementara selama 15 menit karena 5 kali percobaan gagal.',
        status: 429,
      };
    }

    return {
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Kredensial Operator salah.',
      status: 401,
    };
  }

  const nowIso = new Date().toISOString();

  if (hasActiveOperatorSession(op)) {
    await adminClient
      .from('operators')
      .update({
        failed_attempts: 0,
        locked_until: null,
        duplicate_login_attempts: (op.duplicate_login_attempts ?? 0) + 1,
        last_duplicate_login_at: nowIso,
        last_duplicate_login_ip: ipAddress,
      })
      .eq('id', op.id);

    await recordAuditLog({
      actorType: 'OPERATOR',
      actorId: op.id,
      actorName: op.full_name,
      action: 'OPERATOR_DUPLICATE_LOGIN_BLOCKED',
      entityType: 'operators',
      entityId: op.id,
      payload: {
        mode: dto.mode,
        active_session_expires_at: op.active_session_expires_at,
        duplicate_login_attempts: (op.duplicate_login_attempts ?? 0) + 1,
      },
      ipAddress,
    });

    return {
      ok: false,
      code: 'SESSION_ALREADY_ACTIVE',
      message:
        'Akun sudah digunakan login di perangkat lain. Silakan keluar (logout) terlebih dahulu dari perangkat sebelumnya, atau hubungi Admin jika HP bermasalah / tautan diduga bocor.',
      status: 409,
    };
  }

  const sessionId = randomUUID();
  const sessionExpiresAt = new Date(Date.now() + OPERATOR_SESSION_TTL_SECONDS * 1000).toISOString();

  const { data: claimedSession, error: claimError } = await adminClient
    .from('operators')
    .update({
      failed_attempts: 0,
      locked_until: null,
      last_login_at: nowIso,
      active_session_id: sessionId,
      active_session_expires_at: sessionExpiresAt,
    })
    .eq('id', op.id)
    .or(`active_session_id.is.null,active_session_expires_at.lte.${nowIso}`)
    .select('id')
    .maybeSingle();

  if (claimError) {
    if (claimError.message?.includes('active_session_id')) {
      throw new Error(
        'Kolom sesi tunggal operator belum tersedia. Jalankan migrasi supabase/migrations/20261206000003_operator_single_session.sql di Supabase SQL Editor.',
      );
    }
    throw claimError;
  }

  if (!claimedSession) {
    return {
      ok: false,
      code: 'SESSION_ALREADY_ACTIVE',
      message:
        'Akun sudah digunakan login di perangkat lain. Silakan keluar (logout) terlebih dahulu dari perangkat sebelumnya atau hubungi Admin.',
      status: 409,
    };
  }

  const sessionToken = await signOperatorSession({
    sub: op.id,
    name: op.full_name,
    vid: op.village_id,
    tps: op.tps_number,
    tv: op.token_version,
    sid: sessionId,
  });

  await recordAuditLog({
    actorType: 'OPERATOR',
    actorId: op.id,
    actorName: op.full_name,
    action: 'OPERATOR_LOGIN_SUCCESS',
    entityType: 'operators',
    entityId: op.id,
    payload: { mode: dto.mode },
    ipAddress,
  });

  return {
    ok: true,
    data: {
      token: sessionToken,
      operator_id: op.id,
      full_name: op.full_name,
      village_id: op.village_id,
      tps_number: op.tps_number,
      schedule_status: schedule,
    },
  };
}

export async function logoutOperator(
  operatorId: string,
  operatorName: string,
  ipAddress: string | null,
): Promise<void> {
  const adminClient = createAdminClient();
  await adminClient
    .from('operators')
    .update({
      active_session_id: null,
      active_session_expires_at: null,
    })
    .eq('id', operatorId);

  await recordAuditLog({
    actorType: 'OPERATOR',
    actorId: operatorId,
    actorName: operatorName,
    action: 'OPERATOR_LOGOUT',
    entityType: 'operators',
    entityId: operatorId,
    ipAddress,
  });
}

export async function loginLeader(
  rawToken: string,
  ipAddress: string | null,
): Promise<ServiceResult<{ token: string }>> {
  const ctx = await getSystemScheduleContext();
  const expectedHash = ctx.settings?.leader_magic_token_hash;
  if (!expectedHash) {
    return {
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Tautan khusus Pimpinan belum diterbitkan oleh Admin.',
      status: 401,
    };
  }

  const incomingHash = createHash('sha256').update(rawToken.trim()).digest('hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  const incomingBuf = Buffer.from(incomingHash, 'hex');
  const isValid =
    expectedBuf.length === incomingBuf.length && timingSafeEqual(expectedBuf, incomingBuf);

  if (!isValid) {
    await recordAuditLog({
      actorType: 'SYSTEM',
      actorName: 'leader-portal-visitor',
      action: 'LEADER_LOGIN_FAILED',
      entityType: 'system_settings',
      ipAddress,
    });
    return {
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Tautan khusus Pimpinan tidak valid atau sudah diganti oleh Admin.',
      status: 401,
    };
  }

  const sessionToken = await signLeaderSession({
    role: 'LEADER',
    tv: ctx.settings?.leader_token_version ?? 1,
  });

  await recordAuditLog({
    actorType: 'SYSTEM',
    actorName: 'Pimpinan Daerah',
    action: 'LEADER_LOGIN_SUCCESS',
    entityType: 'system_settings',
    entityId: ctx.settings?.id ?? null,
    ipAddress,
  });

  return {
    ok: true,
    data: { token: sessionToken },
  };
}

export async function getSessionSnapshot() {
  const [adminCheck, operatorCheck, leaderCheck, systemCtx] = await Promise.all([
    requireAdminSession(),
    requireOperatorSession(),
    requireLeaderSession(),
    getSystemScheduleContext(),
  ]);

  return {
    admin: adminCheck.ok
      ? {
          id: adminCheck.admin.id,
          full_name: adminCheck.admin.full_name,
          role: adminCheck.admin.role,
        }
      : null,
    operator: operatorCheck.ok
      ? {
          id: operatorCheck.operator.id,
          full_name: operatorCheck.operator.full_name,
          village_id: operatorCheck.operator.village_id,
          tps_number: operatorCheck.operator.tps_number,
        }
      : null,
    leader: leaderCheck.ok ? { role: 'LEADER' as const } : null,
    operator_auth_mode: systemCtx.operator_auth_mode,
    is_public_recap_enabled: systemCtx.is_public_recap_enabled,
    schedule_status: systemCtx.schedule,
  };
}
