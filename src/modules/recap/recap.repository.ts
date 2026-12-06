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
  submitted_at: string | null;
  verified_at: string | null;
  updated_at: string;
}

type DistrictJoin = {
  id: string;
  name: string;
};

type VillageJoin = {
  id: string;
  name: string;
  district_id: string;
  districts: DistrictJoin | DistrictJoin[] | null;
};

type RawCandidateJoinRow = {
  id: string;
  village_id: string;
  ballot_number: number;
  full_name: string;
  is_active: boolean;
  villages: VillageJoin | VillageJoin[] | null;
};

type SubmissionStatusLightRow = {
  id: string;
  village_id: string;
  status: SubmissionWorkflowStatus;
};

type VoteEntryLightRow = {
  submission_id: string;
  candidate_id: string;
  votes: number;
};

function normalizeRel<T>(rel: T | T[] | null): T | null {
  if (!rel) return null;
  if (Array.isArray(rel)) return rel[0] ?? null;
  return rel;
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

  private async listSubmissionStatusesLight(
    villageId?: string,
  ): Promise<SubmissionStatusLightRow[]> {
    const supabase = createAdminClient();
    const rows: SubmissionStatusLightRow[] = [];
    const pageSize = 1000;
    let offset = 0;

    while (true) {
      let query = supabase
        .from('tps_submissions')
        .select('id, village_id, status')
        .order('id', { ascending: true })
        .range(offset, offset + pageSize - 1);

      if (villageId) {
        query = query.eq('village_id', villageId);
      }

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      const batch = (data ?? []) as SubmissionStatusLightRow[];
      rows.push(...batch);
      if (batch.length < pageSize) break;
      offset += pageSize;
    }

    return rows;
  }

  private async listVoteEntriesLight(submissionIds?: string[]): Promise<VoteEntryLightRow[]> {
    const supabase = createAdminClient();
    if (submissionIds && submissionIds.length === 0) {
      return [];
    }

    if (submissionIds) {
      const { data, error } = await supabase
        .from('tps_vote_entries')
        .select('submission_id, candidate_id, votes')
        .in('submission_id', submissionIds)
        .range(0, 999);
      if (error) throw new Error(error.message);
      return (data ?? []) as VoteEntryLightRow[];
    }

    const rows: VoteEntryLightRow[] = [];
    const pageSize = 1000;
    let offset = 0;

    while (true) {
      const { data, error } = await supabase
        .from('tps_vote_entries')
        .select('submission_id, candidate_id, votes')
        .order('id', { ascending: true })
        .range(offset, offset + pageSize - 1);

      if (error) throw new Error(error.message);
      const batch = (data ?? []) as VoteEntryLightRow[];
      rows.push(...batch);
      if (batch.length < pageSize) break;
      offset += pageSize;
    }

    return rows;
  }

  /**
   * Menghitung verified_votes (hanya TERVERIFIKASI) dan provisional_votes
   * (hanya DRAFT + MENUNGGU_VERIFIKASI) secara akurat per calon.
   */
  async listCandidateRecaps(filters?: {
    districtId?: string;
    villageId?: string;
  }): Promise<VillageCandidateRecapRow[]> {
    const supabase = createAdminClient();
    let candQuery = supabase
      .from('candidates')
      .select(
        'id, village_id, ballot_number, full_name, is_active, villages(id, name, district_id, districts(id, name))',
      )
      .order('ballot_number', { ascending: true })
      .range(0, 999);

    if (filters?.villageId) {
      candQuery = candQuery.eq('village_id', filters.villageId);
    }

    const [candRes, submissions] = await Promise.all([
      candQuery,
      this.listSubmissionStatusesLight(filters?.villageId),
    ]);

    if (candRes.error) throw new Error(candRes.error.message);

    const voteEntries = await this.listVoteEntriesLight(
      filters?.villageId ? submissions.map((s) => s.id) : undefined,
    );

    const statusBySubmissionId = new Map<string, SubmissionWorkflowStatus>();
    for (const sub of submissions) {
      statusBySubmissionId.set(sub.id, sub.status);
    }

    const verifiedByCandidate = new Map<string, number>();
    const provisionalByCandidate = new Map<string, number>();

    for (const entry of voteEntries) {
      const subStatus = statusBySubmissionId.get(entry.submission_id);
      if (!subStatus) continue;
      if (subStatus === 'TERVERIFIKASI') {
        verifiedByCandidate.set(
          entry.candidate_id,
          (verifiedByCandidate.get(entry.candidate_id) ?? 0) + entry.votes,
        );
      } else if (subStatus === 'DRAFT' || subStatus === 'MENUNGGU_VERIFIKASI') {
        provisionalByCandidate.set(
          entry.candidate_id,
          (provisionalByCandidate.get(entry.candidate_id) ?? 0) + entry.votes,
        );
      }
    }

    const rows = (candRes.data ?? []) as RawCandidateJoinRow[];
    const mapped: VillageCandidateRecapRow[] = [];

    for (const row of rows) {
      const village = normalizeRel(row.villages);
      const district = normalizeRel(village?.districts ?? null);
      if (filters?.districtId && village?.district_id !== filters.districtId) {
        continue;
      }
      mapped.push({
        candidate_id: row.id,
        village_id: row.village_id,
        village_name: village?.name ?? '-',
        district_id: village?.district_id ?? '',
        district_name: district?.name ?? '-',
        ballot_number: row.ballot_number,
        candidate_name: row.full_name,
        is_active: row.is_active,
        verified_votes: verifiedByCandidate.get(row.id) ?? 0,
        provisional_votes: provisionalByCandidate.get(row.id) ?? 0,
      });
    }

    return mapped;
  }

  async listPublicTpsStatusesByVillageId(
    villageId: string,
  ): Promise<PublicTpsSubmissionStatusRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select('tps_number, status, submitted_at, verified_at, updated_at')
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
