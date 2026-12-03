import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  OPERATOR_SESSION_COOKIE,
  verifyOperatorSessionToken,
} from '@/lib/auth/operator-session';
import type { OperatorAuthMode, ScheduleStatus } from '@/shared/types/api';
import type { AdminProfileRow, OperatorRow, SystemSettingsRow } from '@/shared/types/database';
import { getTodayDateWita } from '@/shared/utils/formatters';
import { jsonError } from '@/shared/utils/response';

export interface SystemScheduleContext {
  settings: SystemSettingsRow | null;
  operator_auth_mode: OperatorAuthMode;
  schedule: ScheduleStatus;
}

export async function getSystemScheduleContext(): Promise<SystemScheduleContext> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('system_settings')
    .select('*')
    .eq('singleton_key', true)
    .maybeSingle<SystemSettingsRow>();

  const todayWita = getTodayDateWita();

  if (!data) {
    return {
      settings: null,
      operator_auth_mode: 'PIN',
      schedule: {
        is_open: false,
        election_date: null,
        is_manually_closed: false,
        today_wita: todayWita,
        reason: 'Pengaturan jadwal pelaksanaan belum dikonfigurasi oleh Admin.',
      },
    };
  }

  let isOpen = true;
  let reason: string | undefined;

  if (data.is_manually_closed) {
    isOpen = false;
    reason = 'Masa penginputan telah ditutup oleh Admin.';
  } else if (!data.election_date) {
    isOpen = false;
    reason = 'Tanggal pelaksanaan Pilkades belum ditetapkan oleh Admin.';
  } else if (data.election_date !== todayWita) {
    isOpen = false;
    reason = `Penginputan hanya dibuka pada tanggal pelaksanaan (${data.election_date} WITA).`;
  }

  return {
    settings: data,
    operator_auth_mode: data.operator_auth_mode,
    schedule: {
      is_open: isOpen,
      election_date: data.election_date,
      is_manually_closed: data.is_manually_closed,
      today_wita: todayWita,
      reason,
    },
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

export type AuthenticatedOperator = Pick<
  OperatorRow,
  'id' | 'full_name' | 'village_id' | 'tps_number' | 'token_version' | 'is_active'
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
      .select('id, full_name, village_id, tps_number, token_version, is_active')
      .eq('id', payload.sub)
      .maybeSingle<AuthenticatedOperator>();

    if (opError || !op || !op.is_active || op.token_version !== payload.tv) {
      return {
        ok: false,
        response: jsonError('UNAUTHORIZED', 'Akses Operator telah dinonaktifkan atau dicabut.', 401),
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
