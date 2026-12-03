import { createAdminClient } from '@/lib/supabase/admin';
import type { SystemSettingsRow } from '@/shared/types/database';
import { getTodayDateWita } from '@/shared/utils/formatters';

export type SystemSettingsPatch = Partial<
  Pick<
    SystemSettingsRow,
    'election_date' | 'operator_auth_mode' | 'is_manually_closed' | 'closed_at' | 'closed_by' | 'updated_by'
  >
>;

export class SettingsRepository {
  async getOrCreateSingleton(): Promise<SystemSettingsRow> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('system_settings')
      .select('*')
      .eq('singleton_key', true)
      .maybeSingle<SystemSettingsRow>();

    if (error) throw error;
    if (data) return data;

    const { data: created, error: insertErr } = await supabase
      .from('system_settings')
      .insert({
        singleton_key: true,
        election_date: getTodayDateWita(),
        is_manually_closed: false,
        operator_auth_mode: 'PIN',
      })
      .select('*')
      .single<SystemSettingsRow>();

    if (insertErr || !created) {
      throw insertErr ?? new Error('Gagal menginisialisasi pengaturan sistem.');
    }
    return created;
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
      throw error ?? new Error('Gagal memperbarui pengaturan sistem.');
    }
    return data;
  }
}
