import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  LEADER_SESSION_COOKIE,
  verifyLeaderSessionToken,
} from '@/lib/auth/leader-session';
import {
  OPERATOR_SESSION_COOKIE,
  verifyOperatorSessionToken,
} from '@/lib/auth/operator-session';
import type { OperatorAuthMode, ScheduleStatus } from '@/shared/types/api';
import type { AdminProfileRow, OperatorRow, SystemSettingsRow } from '@/shared/types/database';
import { jsonError } from '@/shared/utils/response';
import {
  DEFAULT_ELECTION_START_TIME,
  evaluateScheduleStatus,
  normalizeTimeHm,
} from '@/shared/utils/schedule';

export interface SystemScheduleContext {
  settings: SystemSettingsRow | null;
  operator_auth_mode: OperatorAuthMode;
  is_public_recap_enabled: boolean;
  schedule: ScheduleStatus;
}

export async function getSystemScheduleContext(): Promise<SystemScheduleContext> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('system_settings')
    .select('*')
    .eq('singleton_key', true)
    .maybeSingle<SystemSettingsRow>();

  if (!data) {
    return {
      settings: null,
      operator_auth_mode: 'PIN',
      is_public_recap_enabled: true,
      schedule: evaluateScheduleStatus({
        electionDate: null,
        electionStartTime: DEFAULT_ELECTION_START_TIME,
        isManuallyClosed: false,
      }),
    };
  }

  const normalizedSettings: SystemSettingsRow = {
    ...data,
    election_start_time: normalizeTimeHm(data.election_start_time),
    is_public_recap_enabled: data.is_public_recap_enabled ?? true,
    leader_magic_token_hash: data.leader_magic_token_hash ?? null,
    leader_token_version: data.leader_token_version ?? 1,
  };

  return {
    settings: normalizedSettings,
    operator_auth_mode: normalizedSettings.operator_auth_mode,
    is_public_recap_enabled: normalizedSettings.is_public_recap_enabled,
    schedule: evaluateScheduleStatus({
      electionDate: normalizedSettings.election_date,
      electionStartTime: normalizedSettings.election_start_time,
      isManuallyClosed: normalizedSettings.is_manually_closed,
    }),
  };
}

export type AdminGuardResult =
  | { ok: true; admin: AdminProfileRow }
  | { ok: false; response: NextResponse };

export async function requireAdminSession(): Promise<AdminGuardResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Sesi Admin tidak ditemukan atau sudah berakhir.', 401),
      };
    }

    const adminClient = createAdminClient();
    const { data: profile, error: profileError } = await adminClient
      .from('admin_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle<AdminProfileRow>();

    if (profileError || !profile || !profile.is_active) {
      return {
        ok: false,
        response: jsonError('FORBIDDEN', 'Akun ini tidak memiliki hak akses Admin aktif.', 403),
      };
    }

    return { ok: true, admin: profile };
  } catch {
    return {
      ok: false,
      response: jsonError('UNAUTHORIZED', 'Gagal memverifikasi sesi Admin.', 401),
    };
  }
}

export function hasActiveOperatorSession(
  op: Pick<OperatorRow, 'active_session_id' | 'active_session_expires_at'>,
  nowMs: number = Date.now(),
): boolean {
  if (!op.active_session_id) return false;
  if (!op.active_session_expires_at) return true;
  return new Date(op.active_session_expires_at).getTime() > nowMs;
}

export type AuthenticatedOperator = Pick<
  OperatorRow,
  | 'id'
  | 'full_name'
  | 'village_id'
  | 'tps_number'
  | 'token_version'
  | 'active_session_id'
  | 'active_session_expires_at'
  | 'is_active'
>;

export type OperatorGuardResult =
  | { ok: true; operator: AuthenticatedOperator; schedule: ScheduleStatus }
  | { ok: false; response: NextResponse };

export async function requireOperatorSession(options?: {
  requireOpenSchedule?: boolean;
}): Promise<OperatorGuardResult> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(OPERATOR_SESSION_COOKIE)?.value;

    if (!rawToken) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Silakan masuk terlebih dahulu sebagai Operator.', 401),
      };
    }

    const payload = await verifyOperatorSessionToken(rawToken);
    if (!payload) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Sesi Operator tidak valid atau kedaluwarsa.', 401),
      };
    }

    const adminClient = createAdminClient();
    const { data: op, error: opError } = await adminClient
      .from('operators')
      .select(
        'id, full_name, village_id, tps_number, token_version, active_session_id, active_session_expires_at, is_active',
      )
      .eq('id', payload.sub)
      .maybeSingle<AuthenticatedOperator>();

    const isSessionExpired =
      op?.active_session_expires_at !== null &&
      op?.active_session_expires_at !== undefined &&
      new Date(op.active_session_expires_at).getTime() <= Date.now();

    if (
      opError ||
      !op ||
      !op.is_active ||
      op.token_version !== payload.tv ||
      (op.active_session_id ?? null) !== (payload.sid ?? null) ||
      isSessionExpired
    ) {
      return {
        ok: false,
        response: jsonError(
          'UNAUTHORIZED',
          'Sesi Operator telah dicabut, kedaluwarsa, atau dinonaktifkan.',
          401,
        ),
      };
    }

    const { schedule } = await getSystemScheduleContext();
    if (options?.requireOpenSchedule && !schedule.is_open) {
      return {
        ok: false,
        response: jsonError(
          'SCHEDULE_LOCKED',
          schedule.reason ?? 'Penginputan sedang terkunci di luar jadwal pelaksanaan.',
          403,
        ),
      };
    }

    return { ok: true, operator: op, schedule };
  } catch {
    return {
      ok: false,
      response: jsonError('UNAUTHORIZED', 'Gagal memverifikasi sesi Operator.', 401),
    };
  }
}

export type LeaderGuardResult =
  | { ok: true }
  | { ok: false; response: NextResponse };

export async function requireLeaderSession(): Promise<LeaderGuardResult> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(LEADER_SESSION_COOKIE)?.value;
    if (!rawToken) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Silakan buka tautan khusus Pimpinan terlebih dahulu.', 401),
      };
    }

    const payload = await verifyLeaderSessionToken(rawToken);
    if (!payload) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Sesi Pimpinan tidak valid atau kedaluwarsa.', 401),
      };
    }

    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from('system_settings')
      .select('leader_magic_token_hash, leader_token_version')
      .eq('singleton_key', true)
      .maybeSingle<Pick<SystemSettingsRow, 'leader_magic_token_hash' | 'leader_token_version'>>();

    if (
      error ||
      !data ||
      !data.leader_magic_token_hash ||
      (data.leader_token_version ?? 1) !== payload.tv
    ) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Tautan khusus Pimpinan telah dicabut atau diganti oleh Admin.', 401),
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      response: jsonError('UNAUTHORIZED', 'Gagal memverifikasi sesi Pimpinan.', 401),
    };
  }
}
