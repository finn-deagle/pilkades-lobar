import { createAdminClient } from '@/lib/supabase/admin';
import type { OperatorRow } from '@/shared/types/database';

export interface PublicOperator {
  id: string;
  full_name: string;
  village_id: string | null;
  village_name: string | null;
  username: string | null;
  operator_code: string | null;
  has_password: boolean;
  has_pin: boolean;
  has_magic_link: boolean;
  token_version: number;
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

export function toPublicOperator(row: OperatorWithVillage): PublicOperator {
  return {
    id: row.id,
    full_name: row.full_name,
    village_id: row.village_id,
    village_name: row.villages?.name ?? null,
    username: row.username,
    operator_code: row.operator_code,
    has_password: Boolean(row.password_hash),
    has_pin: Boolean(row.pin_hash),
    has_magic_link: Boolean(row.magic_token_hash),
    token_version: row.token_version,
    failed_attempts: row.failed_attempts,
    locked_until: row.locked_until,
    is_active: row.is_active,
    last_login_at: row.last_login_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export class OperatorsRepository {
  async listAll(): Promise<PublicOperator[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('operators')
      .select('*, villages(name)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return ((data as OperatorWithVillage[]) ?? []).map(toPublicOperator);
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

  async create(input: {
    full_name: string;
    village_id: string | null;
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
    return toPublicOperator(data);
  }

  async update(
    id: string,
    patch: Partial<
      Pick<
        OperatorRow,
        | 'full_name'
        | 'village_id'
        | 'username'
        | 'password_hash'
        | 'operator_code'
        | 'pin_hash'
        | 'magic_token_hash'
        | 'token_version'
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
    return data ? toPublicOperator(data) : null;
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
