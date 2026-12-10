import { hasActiveOperatorSession } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import type { OperatorRow } from '@/shared/types/database';

export interface PublicOperator {
  id: string;
  full_name: string;
  village_id: string | null;
  village_name: string | null;
  assigned_village_ids: string[];
  assigned_villages: Array<{ id: string; name: string }>;
  tps_number: number | null;
  username: string | null;
  operator_code: string | null;
  has_password: boolean;
  has_pin: boolean;
  has_magic_link: boolean;
  token_version: number;
  has_active_session: boolean;
  active_session_expires_at: string | null;
  duplicate_login_attempts: number;
  last_duplicate_login_at: string | null;
  last_duplicate_login_ip: string | null;
  spam_locked_at: string | null;
  spam_lock_reason: string | null;
  failed_attempts: number;
  locked_until: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

type OperatorWithVillage = OperatorRow & {
  villages: { name: string } | null;
};

export function toPublicOperator(
  row: OperatorWithVillage,
  villageNameMap?: Map<string, string>,
): PublicOperator {
  const activeSession = hasActiveOperatorSession(row);
  const assignedIds = row.assigned_village_ids ?? [];
  const assignedVillages = assignedIds.map((id) => ({
    id,
    name: villageNameMap?.get(id) ?? id,
  }));
  return {
    id: row.id,
    full_name: row.full_name,
    village_id: row.village_id,
    village_name: row.villages?.name ?? null,
    assigned_village_ids: assignedIds,
    assigned_villages: assignedVillages,
    tps_number: row.tps_number,
    username: row.username,
    operator_code: row.operator_code,
    has_password: Boolean(row.password_hash),
    has_pin: Boolean(row.pin_hash),
    has_magic_link: Boolean(row.magic_token_hash),
    token_version: row.token_version,
    has_active_session: activeSession,
    active_session_expires_at: activeSession ? row.active_session_expires_at : null,
    duplicate_login_attempts: row.duplicate_login_attempts ?? 0,
    last_duplicate_login_at: row.last_duplicate_login_at ?? null,
    last_duplicate_login_ip: row.last_duplicate_login_ip ?? null,
    spam_locked_at: row.spam_locked_at ?? null,
    spam_lock_reason: row.spam_lock_reason ?? null,
    failed_attempts: row.failed_attempts,
    locked_until: row.locked_until,
    is_active: row.is_active,
    last_login_at: row.last_login_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export class OperatorsRepository {
  async listAll(filters?: { villageId?: string }): Promise<PublicOperator[]> {
    const supabase = createAdminClient();
    const pageSize = 1000;
    const allRows: OperatorWithVillage[] = [];
    let from = 0;

    while (true) {
      let query = supabase
        .from('operators')
        .select('*, villages(name)')
        .order('village_id', { ascending: true, nullsFirst: true })
        .order('tps_number', { ascending: true, nullsFirst: true })
        .order('created_at', { ascending: false })
        .range(from, from + pageSize - 1);

      if (filters?.villageId) {
        query = query.eq('village_id', filters.villageId);
      }

      const { data, error } = await query;
      if (error) throw error;

      const batch = (data as OperatorWithVillage[]) ?? [];
      allRows.push(...batch);
      if (batch.length < pageSize) break;
      from += pageSize;
    }

    const villageNameMap = await this.buildVillageNameMapForRows(allRows);
    return allRows.map((row) => toPublicOperator(row, villageNameMap));
  }

  private async buildVillageNameMapForRows(
    rows: Array<{ assigned_village_ids?: string[] | null }>,
  ): Promise<Map<string, string>> {
    const ids = new Set<string>();
    for (const row of rows) {
      for (const vid of row.assigned_village_ids ?? []) {
        ids.add(vid);
      }
    }
    const map = new Map<string, string>();
    if (ids.size === 0) return map;

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .select('id, name')
      .in('id', Array.from(ids));

    if (error) throw error;
    for (const v of (data as Array<{ id: string; name: string }>) ?? []) {
      map.set(v.id, v.name);
    }
    return map;
  }

  async findVillagesByIds(ids: string[]): Promise<Array<{ id: string; name: string }>> {
    if (ids.length === 0) return [];
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('villages').select('id, name').in('id', ids);
    if (error) throw error;
    return (data as Array<{ id: string; name: string }>) ?? [];
  }

  async findRowById(id: string): Promise<OperatorWithVillage | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('operators')
      .select('*, villages(name)')
      .eq('id', id)
      .maybeSingle<OperatorWithVillage>();

    if (error) throw error;
    return data;
  }

  async findVillageInfo(villageId: string): Promise<{
    id: string;
    name: string;
    tps_count: number;
    district_name: string;
  } | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .select('id, name, tps_count, districts!inner(name)')
      .eq('id', villageId)
      .maybeSingle<{
        id: string;
        name: string;
        tps_count: number;
        districts: { name: string };
      }>();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      tps_count: data.tps_count,
      district_name: data.districts.name,
    };
  }

  async listAssignedTpsNumbers(villageId: string): Promise<number[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('operators')
      .select('tps_number')
      .eq('village_id', villageId)
      .not('tps_number', 'is', null);

    if (error) throw error;
    return ((data as Array<{ tps_number: number }>) ?? []).map((r) => r.tps_number);
  }

  async listExistingCodesAndUsernames(): Promise<{
    codes: Set<string>;
    usernames: Set<string>;
  }> {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('operators').select('operator_code, username');
    if (error) throw error;

    const codes = new Set<string>();
    const usernames = new Set<string>();
    for (const row of (data as Array<{ operator_code: string | null; username: string | null }>) ?? []) {
      if (row.operator_code) codes.add(row.operator_code.toUpperCase());
      if (row.username) usernames.add(row.username.toLowerCase());
    }
    return { codes, usernames };
  }

  async create(input: {
    full_name: string;
    village_id: string | null;
    assigned_village_ids?: string[];
    tps_number: number | null;
    username: string | null;
    password_hash: string | null;
    operator_code: string | null;
    pin_hash: string | null;
    magic_token_hash: string | null;
    is_active: boolean;
  }): Promise<PublicOperator> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('operators')
      .insert(input)
      .select('*, villages(name)')
      .single<OperatorWithVillage>();

    if (error || !data) throw error ?? new Error('Gagal membuat operator.');
    const villageNameMap = await this.buildVillageNameMapForRows([data]);
    return toPublicOperator(data, villageNameMap);
  }

  async createMany(
    rows: Array<{
      full_name: string;
      village_id: string;
      tps_number: number;
      username: string;
      password_hash: string;
      operator_code: string;
      pin_hash: string;
      magic_token_hash: string;
      is_active: boolean;
    }>,
  ): Promise<void> {
    if (rows.length === 0) return;
    const supabase = createAdminClient();
    const { error } = await supabase.from('operators').insert(rows);
    if (error) throw error;
  }

  async update(
    id: string,
    patch: Partial<
      Pick<
        OperatorRow,
        | 'full_name'
        | 'village_id'
        | 'assigned_village_ids'
        | 'tps_number'
        | 'username'
        | 'password_hash'
        | 'operator_code'
        | 'pin_hash'
        | 'magic_token_hash'
        | 'token_version'
        | 'active_session_id'
        | 'active_session_expires_at'
        | 'duplicate_login_attempts'
        | 'last_duplicate_login_at'
        | 'last_duplicate_login_ip'
        | 'spam_locked_at'
        | 'spam_lock_reason'
        | 'failed_attempts'
        | 'locked_until'
        | 'is_active'
      >
    >,
  ): Promise<PublicOperator | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('operators')
      .update(patch)
      .eq('id', id)
      .select('*, villages(name)')
      .maybeSingle<OperatorWithVillage>();

    if (error) throw error;
    if (!data) return null;
    const villageNameMap = await this.buildVillageNameMapForRows([data]);
    return toPublicOperator(data, villageNameMap);
  }

  async delete(id: string): Promise<boolean> {
    const supabase = createAdminClient();
    const { error, count } = await supabase
      .from('operators')
      .delete({ count: 'exact' })
      .eq('id', id);

    if (error) throw error;
    return (count ?? 0) > 0;
  }
}
