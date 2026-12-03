import { createAdminClient } from '@/lib/supabase/admin';
import type { CandidateRow, DistrictRow, VillageRow } from '@/shared/types/database';

export interface VillageWithDistrict extends VillageRow {
  district_name: string;
  candidate_count: number;
}

export class MasterRepository {
  async listDistricts(): Promise<DistrictRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('districts')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return (data as DistrictRow[]) ?? [];
  }

  async listVillages(filters?: {
    districtId?: string;
    search?: string;
  }): Promise<VillageWithDistrict[]> {
    const supabase = createAdminClient();
    let query = supabase
      .from('villages')
      .select('*, districts!inner(name), candidates(count)')
      .order('name', { ascending: true });

    if (filters?.districtId) {
      query = query.eq('district_id', filters.districtId);
    }
    if (filters?.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    type RawRow = VillageRow & {
      districts: { name: string };
      candidates: Array<{ count: number }>;
    };

    return ((data as RawRow[]) ?? []).map((row) => ({
      id: row.id,
      district_id: row.district_id,
      name: row.name,
      tps_count: row.tps_count,
      created_at: row.created_at,
      updated_at: row.updated_at,
      district_name: row.districts.name,
      candidate_count: row.candidates?.[0]?.count ?? 0,
    }));
  }

  async createVillage(input: {
    district_id: string;
    name: string;
    tps_count: number;
  }): Promise<VillageRow> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .insert(input)
      .select('*')
      .single<VillageRow>();

    if (error || !data) throw error ?? new Error('Gagal menambah desa.');
    return data;
  }

  async updateVillage(
    id: string,
    patch: { name?: string; tps_count?: number },
  ): Promise<VillageRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle<VillageRow>();

    if (error) throw error;
    return data;
  }

  async deleteVillage(id: string): Promise<boolean> {
    const supabase = createAdminClient();
    const { error, count } = await supabase
      .from('villages')
      .delete({ count: 'exact' })
      .eq('id', id);

    if (error) throw error;
    return (count ?? 0) > 0;
  }

  async listCandidates(villageId: string): Promise<CandidateRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .eq('village_id', villageId)
      .order('ballot_number', { ascending: true });

    if (error) throw error;
    return (data as CandidateRow[]) ?? [];
  }

  async createCandidate(input: {
    village_id: string;
    ballot_number: number;
    full_name: string;
    is_active: boolean;
  }): Promise<CandidateRow> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('candidates')
      .insert(input)
      .select('*')
      .single<CandidateRow>();

    if (error || !data) throw error ?? new Error('Gagal menambah calon.');
    return data;
  }

  async updateCandidate(
    id: string,
    patch: { ballot_number?: number; full_name?: string; is_active?: boolean },
  ): Promise<CandidateRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('candidates')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle<CandidateRow>();

    if (error) throw error;
    return data;
  }

  async deleteCandidate(id: string): Promise<boolean> {
    const supabase = createAdminClient();
    const { error, count } = await supabase
      .from('candidates')
      .delete({ count: 'exact' })
      .eq('id', id);

    if (error) throw error;
    return (count ?? 0) > 0;
  }
}
