import { createAdminClient } from '@/lib/supabase/admin';
import type {
  VerificationSortOption,
  VerificationStatusFilter,
} from '@/modules/verification/verification.dto';
import type {
  AuditLogRow,
  CandidateRow,
  SubmissionWorkflowStatus,
  TpsSubmissionRow,
  TpsVoteEntryRow,
} from '@/shared/types/database';

type DistrictJoin = {
  id: string;
  name: string;
};

type VillageJoin = {
  id: string;
  name: string;
  district_id: string;
  tps_count: number;
  districts: DistrictJoin | DistrictJoin[] | null;
};

type RawSubmissionWithVillage = TpsSubmissionRow & {
  villages: VillageJoin | VillageJoin[] | null;
};

type RawVillageWithDistrict = {
  id: string;
  name: string;
  district_id: string;
  tps_count: number;
  districts: DistrictJoin | DistrictJoin[] | null;
};

export interface VerificationVillageInfo {
  id: string;
  name: string;
  district_id: string;
  district_name: string;
  tps_count: number;
}

export interface SubmissionWithVillage {
  submission: TpsSubmissionRow;
  village: VerificationVillageInfo;
}

export type MonitoringSubmissionSummary = Pick<
  TpsSubmissionRow,
  | 'id'
  | 'village_id'
  | 'tps_number'
  | 'status'
  | 'c1_photo_path'
  | 'submitted_at'
  | 'verified_at'
  | 'updated_at'
>;

export interface VerificationCountsMeta {
  pending_count: number;
  draft_count: number;
  verified_count: number;
}

function normalizeRelation<T>(rel: T | T[] | null): T | null {
  if (!rel) return null;
  if (Array.isArray(rel)) return rel[0] ?? null;
  return rel;
}

function mapVillageInfo(village: VillageJoin | RawVillageWithDistrict | null): VerificationVillageInfo {
  const district = normalizeRelation(village?.districts ?? null);
  return {
    id: village?.id ?? '',
    name: village?.name ?? '-',
    district_id: village?.district_id ?? '',
    district_name: district?.name ?? '-',
    tps_count: village?.tps_count ?? 1,
  };
}

export class VerificationRepository {
  async listVillageIdsByDistrictId(districtId: string): Promise<string[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .select('id')
      .eq('district_id', districtId)
      .range(0, 499);

    if (error) throw new Error(error.message);
    return ((data ?? []) as Array<{ id: string }>).map((row) => row.id);
  }

  async countSubmissionsByStatus(villageIds?: string[]): Promise<VerificationCountsMeta> {
    if (villageIds !== undefined && villageIds.length === 0) {
      return {
        pending_count: 0,
        draft_count: 0,
        verified_count: 0,
      };
    }

    const supabase = createAdminClient();
    let pendingQuery = supabase
      .from('tps_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'MENUNGGU_VERIFIKASI');
    let draftQuery = supabase
      .from('tps_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'DRAFT');
    let verifiedQuery = supabase
      .from('tps_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'TERVERIFIKASI');

    if (villageIds !== undefined) {
      pendingQuery = pendingQuery.in('village_id', villageIds);
      draftQuery = draftQuery.in('village_id', villageIds);
      verifiedQuery = verifiedQuery.in('village_id', villageIds);
    }

    const [pendingRes, draftRes, verifiedRes] = await Promise.all([
      pendingQuery,
      draftQuery,
      verifiedQuery,
    ]);

    if (pendingRes.error) throw new Error(pendingRes.error.message);
    if (draftRes.error) throw new Error(draftRes.error.message);
    if (verifiedRes.error) throw new Error(verifiedRes.error.message);

    return {
      pending_count: pendingRes.count ?? 0,
      draft_count: draftRes.count ?? 0,
      verified_count: verifiedRes.count ?? 0,
    };
  }

  async listSubmissions(params: {
    status: VerificationStatusFilter;
    sort: VerificationSortOption;
    villageId?: string;
    villageIds?: string[];
    page: number;
    limit: number;
  }): Promise<{ items: SubmissionWithVillage[]; total: number }> {
    if (params.villageIds !== undefined && params.villageIds.length === 0) {
      return { items: [], total: 0 };
    }

    const supabase = createAdminClient();
    let query = supabase
      .from('tps_submissions')
      .select('*, villages(id, name, district_id, tps_count, districts(id, name))', {
        count: 'exact',
      });

    if (params.status !== 'ALL') {
      query = query.eq('status', params.status);
    }

    if (params.villageId) {
      query = query.eq('village_id', params.villageId);
    } else if (params.villageIds !== undefined) {
      query = query.in('village_id', params.villageIds);
    }

    if (params.sort === 'oldest_first') {
      query = query
        .order('submitted_at', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true });
    } else {
      query = query
        .order('submitted_at', { ascending: false, nullsFirst: false })
        .order('updated_at', { ascending: false });
    }

    const from = (params.page - 1) * params.limit;
    const to = params.page * params.limit - 1;
    const { data, count, error } = await query.range(from, to);

    if (error) throw new Error(error.message);

    const rows = (data ?? []) as RawSubmissionWithVillage[];
    const items = rows.map((row) => {
      const { villages, ...submission } = row;
      const village = mapVillageInfo(normalizeRelation(villages));
      return {
        submission: submission as TpsSubmissionRow,
        village,
      };
    });

    return {
      items,
      total: count ?? 0,
    };
  }

  async listVoteEntriesBySubmissionIds(submissionIds: string[]): Promise<TpsVoteEntryRow[]> {
    if (submissionIds.length === 0) return [];
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_vote_entries')
      .select('*')
      .in('submission_id', submissionIds)
      .range(0, 4999);

    if (error) throw new Error(error.message);
    return (data ?? []) as TpsVoteEntryRow[];
  }

  async findNextPendingSubmissionId(
    excludeSubmissionId?: string,
    villageIds?: string[],
  ): Promise<string | null> {
    if (villageIds !== undefined && villageIds.length === 0) {
      return null;
    }

    const supabase = createAdminClient();
    let query = supabase
      .from('tps_submissions')
      .select('id')
      .eq('status', 'MENUNGGU_VERIFIKASI');

    if (excludeSubmissionId) {
      query = query.neq('id', excludeSubmissionId);
    }

    if (villageIds !== undefined) {
      query = query.in('village_id', villageIds);
    }

    const { data, error } = await query
      .order('submitted_at', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle<{ id: string }>();

    if (error) throw new Error(error.message);
    return data?.id ?? null;
  }

  async findSubmissionDetailById(submissionId: string): Promise<SubmissionWithVillage | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select('*, villages(id, name, district_id, tps_count, districts(id, name))')
      .eq('id', submissionId)
      .maybeSingle<RawSubmissionWithVillage>();

    if (error) throw new Error(error.message);
    if (!data) return null;

    const { villages, ...submission } = data;
    return {
      submission: submission as TpsSubmissionRow,
      village: mapVillageInfo(normalizeRelation(villages)),
    };
  }

  async findAdminNameById(adminId: string): Promise<string | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('full_name')
      .eq('id', adminId)
      .maybeSingle<{ full_name: string }>();

    if (error) throw new Error(error.message);
    return data?.full_name ?? null;
  }

  async listCandidatesByVillageId(villageId: string): Promise<CandidateRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .eq('village_id', villageId)
      .order('ballot_number', { ascending: true })
      .range(0, 199);

    if (error) throw new Error(error.message);
    return (data ?? []) as CandidateRow[];
  }

  async listAuditLogsBySubmissionId(submissionId: string): Promise<AuditLogRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('entity_type', 'tps_submissions')
      .eq('entity_id', submissionId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw new Error(error.message);
    return (data ?? []) as AuditLogRow[];
  }

  async approveSubmission(params: {
    submissionId: string;
    adminId: string;
    adminNotes: string | null;
    verifiedAt: string;
  }): Promise<TpsSubmissionRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .update({
        status: 'TERVERIFIKASI' satisfies SubmissionWorkflowStatus,
        verified_by: params.adminId,
        verified_at: params.verifiedAt,
        admin_notes: params.adminNotes,
      })
      .eq('id', params.submissionId)
      .eq('status', 'MENUNGGU_VERIFIKASI')
      .select('*')
      .maybeSingle<TpsSubmissionRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async reopenSubmissionToDraft(params: {
    submissionId: string;
    adminNotes: string;
  }): Promise<TpsSubmissionRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .update({
        status: 'DRAFT' satisfies SubmissionWorkflowStatus,
        submitted_at: null,
        submitted_by: null,
        admin_notes: params.adminNotes,
      })
      .eq('id', params.submissionId)
      .eq('status', 'MENUNGGU_VERIFIKASI')
      .select('*')
      .maybeSingle<TpsSubmissionRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async upsertVoteEntries(
    submissionId: string,
    entries: Array<{ candidate_id: string; votes: number }>,
  ): Promise<TpsVoteEntryRow[]> {
    if (entries.length === 0) return [];
    const supabase = createAdminClient();
    const rows = entries.map((entry) => ({
      submission_id: submissionId,
      candidate_id: entry.candidate_id,
      votes: entry.votes,
    }));

    const { data, error } = await supabase
      .from('tps_vote_entries')
      .upsert(rows, { onConflict: 'submission_id,candidate_id' })
      .select('*');

    if (error) throw new Error(error.message);
    return (data ?? []) as TpsVoteEntryRow[];
  }

  async updateSubmissionCorrection(params: {
    submissionId: string;
    c1PhotoPath?: string;
    c1UploadedAt?: string;
    adminNotes?: string | null;
    approveImmediately: boolean;
    adminId: string;
    nowIso: string;
    preserveSubmittedAt: string | null;
  }): Promise<TpsSubmissionRow | null> {
    const supabase = createAdminClient();
    const patch: Record<string, unknown> = {
      is_corrected_by_admin: true,
    };

    if (params.c1PhotoPath !== undefined) {
      patch.c1_photo_path = params.c1PhotoPath;
      patch.c1_uploaded_at = params.c1UploadedAt ?? params.nowIso;
    }

    if (params.adminNotes !== undefined) {
      patch.admin_notes = params.adminNotes;
    }

    if (params.approveImmediately) {
      patch.status = 'TERVERIFIKASI' satisfies SubmissionWorkflowStatus;
      patch.verified_by = params.adminId;
      patch.verified_at = params.nowIso;
      patch.submitted_at = params.preserveSubmittedAt ?? params.nowIso;
    }

    const { data, error } = await supabase
      .from('tps_submissions')
      .update(patch)
      .eq('id', params.submissionId)
      .select('*')
      .maybeSingle<TpsSubmissionRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async listDistricts(): Promise<DistrictJoin[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('districts')
      .select('id, name')
      .order('name', { ascending: true })
      .range(0, 199);

    if (error) throw new Error(error.message);
    return (data ?? []) as DistrictJoin[];
  }

  async listAllVillagesWithDistrict(): Promise<VerificationVillageInfo[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .select('id, name, district_id, tps_count, districts(id, name)')
      .order('name', { ascending: true })
      .range(0, 499);

    if (error) throw new Error(error.message);
    return ((data ?? []) as RawVillageWithDistrict[]).map((row) => mapVillageInfo(row));
  }

  async listAllSubmissionSummaries(): Promise<MonitoringSubmissionSummary[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select(
        'id, village_id, tps_number, status, c1_photo_path, submitted_at, verified_at, updated_at',
      )
      .range(0, 1999);

    if (error) throw new Error(error.message);
    return (data ?? []) as MonitoringSubmissionSummary[];
  }
}
