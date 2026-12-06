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
    | 'closed_at'
    | 'closed_by'
    | 'updated_by'
  >
>;

function normalizeSettingsRow(row: SystemSettingsRow): SystemSettingsRow {
  return {
    ...row,
    election_start_time: normalizeTimeHm(row.election_start_time),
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
      if (error?.message?.includes('election_start_time')) {
        throw new Error(
          'Kolom election_start_time belum tersedia di database. Jalankan migrasi supabase/migrations/20261206000002_election_start_time.sql di Supabase SQL Editor.',
        );
      }
      throw error ?? new Error('Gagal memperbarui pengaturan sistem.');
    }
    return normalizeSettingsRow(data);
  }
}
