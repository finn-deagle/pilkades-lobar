import { createAdminClient } from '@/lib/supabase/admin';
import type { SystemSettingsRow } from '@/shared/types/database';
import { getTodayDateWita } from '@/shared/utils/formatters';
import { DEFAULT_ELECTION_START_TIME, normalizeTimeHm } from '@/shared/utils/schedule';

export type SystemSettingsPatch = Partial<
  Pick<
    SystemSettingsRow,
    | 'election_date'
    | 'election_start_time'
    | 'operator_auth_mode'
    | 'is_manually_closed'
    | 'is_public_recap_enabled'
    | 'leader_magic_token_hash'
    | 'leader_token_version'
    | 'closed_at'
    | 'closed_by'
    | 'updated_by'
  >
>;

export type PublicSystemSettings = Omit<SystemSettingsRow, 'leader_magic_token_hash'> & {
  has_leader_link: boolean;
};

export function sanitizeSystemSettings(row: SystemSettingsRow): PublicSystemSettings {
  const { leader_magic_token_hash, ...rest } = row;
  return {
    ...rest,
    has_leader_link: Boolean(leader_magic_token_hash),
  };
}

function normalizeSettingsRow(row: SystemSettingsRow): SystemSettingsRow {
  return {
    ...row,
    election_start_time: normalizeTimeHm(row.election_start_time),
    is_public_recap_enabled: row.is_public_recap_enabled ?? true,
    leader_magic_token_hash: row.leader_magic_token_hash ?? null,
    leader_token_version: row.leader_token_version ?? 1,
  };
}

export class SettingsRepository {
  async getOrCreateSingleton(): Promise<SystemSettingsRow> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('system_settings')
      .select('*')
      .eq('singleton_key', true)
      .maybeSingle<SystemSettingsRow>();

    if (error) throw error;
    if (data) return normalizeSettingsRow(data);

    const { data: created, error: insertErr } = await supabase
      .from('system_settings')
      .insert({
        singleton_key: true,
        election_date: getTodayDateWita(),
        election_start_time: DEFAULT_ELECTION_START_TIME,
        is_manually_closed: false,
        operator_auth_mode: 'PIN',
      })
      .select('*')
      .single<SystemSettingsRow>();

    if (insertErr || !created) {
      throw insertErr ?? new Error('Gagal menginisialisasi pengaturan sistem.');
    }
    return normalizeSettingsRow(created);
  }

  async updateSingleton(patch: SystemSettingsPatch): Promise<SystemSettingsRow> {
    const existing = await this.getOrCreateSingleton();
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('system_settings')
      .update(patch)
      .eq('id', existing.id)
      .select('*')
      .single<SystemSettingsRow>();

    if (error || !data) {
      if (
        error?.message?.includes('election_start_time') ||
        error?.message?.includes('is_public_recap_enabled') ||
        error?.message?.includes('leader_magic_token_hash')
      ) {
        throw new Error(
          'Kolom pengaturan terbaru belum tersedia di database. Jalankan migrasi SQL terbaru di Supabase SQL Editor.',
        );
      }
      throw error ?? new Error('Gagal memperbarui pengaturan sistem.');
    }
    return normalizeSettingsRow(data);
  }
}
