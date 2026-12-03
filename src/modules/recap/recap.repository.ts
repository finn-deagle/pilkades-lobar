import { createAdminClient } from '@/lib/supabase/admin';
import type {
  SubmissionWorkflowStatus,
  VillageCandidateRecapRow,
  VillageProgressSummaryRow,
} from '@/shared/types/database';

export interface PublicDistrictItem {
  id: string;
  name: string;
}

export interface PublicTpsSubmissionStatusRow {
  tps_number: number;
  status: SubmissionWorkflowStatus;
  c1_photo_path: string | null;
  c1_uploaded_at: string | null;
  submitted_at: string | null;
  verified_at: string | null;
  updated_at: string;
}

export class RecapRepository {
  async listDistricts(): Promise<PublicDistrictItem[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('districts')
      .select('id, name')
      .order('name', { ascending: true })
      .range(0, 199);

    if (error) throw new Error(error.message);
    return (data ?? []) as PublicDistrictItem[];
  }

  async listVillageProgressSummaries(districtId?: string): Promise<VillageProgressSummaryRow[]> {
    const supabase = createAdminClient();
    let query = supabase
      .from('v_village_progress_summary')
      .select('*')
      .order('village_name', { ascending: true })
      .range(0, 499);

    if (districtId) {
      query = query.eq('district_id', districtId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as VillageProgressSummaryRow[];
  }

  async findVillageProgressById(villageId: string): Promise<VillageProgressSummaryRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('v_village_progress_summary')
      .select('*')
      .eq('village_id', villageId)
      .maybeSingle<VillageProgressSummaryRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async listCandidateRecaps(filters?: {
    districtId?: string;
    villageId?: string;
  }): Promise<VillageCandidateRecapRow[]> {
    const supabase = createAdminClient();
    let query = supabase
      .from('v_village_candidate_recap')
      .select('*')
      .order('ballot_number', { ascending: true })
      .range(0, 1999);

    if (filters?.districtId) {
      query = query.eq('district_id', filters.districtId);
    }
    if (filters?.villageId) {
      query = query.eq('village_id', filters.villageId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as VillageCandidateRecapRow[];
  }

  async listPublicTpsStatusesByVillageId(
    villageId: string,
  ): Promise<PublicTpsSubmissionStatusRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select('tps_number, status, c1_photo_path, c1_uploaded_at, submitted_at, verified_at, updated_at')
      .eq('village_id', villageId)
      .order('tps_number', { ascending: true })
      .range(0, 50);

    if (error) throw new Error(error.message);
    return (data ?? []) as PublicTpsSubmissionStatusRow[];
  }

  async findLatestUpdateTimestamp(): Promise<string | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select('updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<{ updated_at: string }>();

    if (error) throw new Error(error.message);
    return data?.updated_at ?? null;
  }
}
