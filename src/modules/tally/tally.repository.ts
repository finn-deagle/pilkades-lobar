import { createAdminClient } from '@/lib/supabase/admin';
import type {
  CandidateRow,
  SubmissionWorkflowStatus,
  TpsSubmissionRow,
  TpsVoteEntryRow,
} from '@/shared/types/database';

type DistrictJoin = {
  id: string;
  name: string;
};

type RawVillageRow = {
  id: string;
  name: string;
  district_id: string;
  tps_count: number;
  districts: DistrictJoin | DistrictJoin[] | null;
};

export interface TallyVillageSummary {
  id: string;
  name: string;
  district_id: string;
  district_name: string;
  tps_count: number;
}

export type TallyCandidateSummary = Pick<
  CandidateRow,
  'id' | 'village_id' | 'ballot_number' | 'full_name' | 'is_active'
>;

export type TallySubmissionSummary = Pick<
  TpsSubmissionRow,
  | 'id'
  | 'village_id'
  | 'tps_number'
  | 'status'
  | 'c1_photo_path'
  | 'c1_uploaded_at'
  | 'submitted_at'
  | 'verified_at'
  | 'updated_at'
>;

function normalizeDistrictRelation(rel: DistrictJoin | DistrictJoin[] | null): DistrictJoin | null {
  if (!rel) return null;
  if (Array.isArray(rel)) return rel[0] ?? null;
  return rel;
}

function mapVillage(row: RawVillageRow): TallyVillageSummary {
  const district = normalizeDistrictRelation(row.districts);
  return {
    id: row.id,
    name: row.name,
    district_id: row.district_id,
    district_name: district?.name ?? '-',
    tps_count: row.tps_count,
  };
}

function isPgUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === '23505'
  );
}

export class TallyRepository {
  async listVillages(villageFilter?: string | string[]): Promise<TallyVillageSummary[]> {
    const supabase = createAdminClient();
    let query = supabase
      .from('villages')
      .select('id, name, district_id, tps_count, districts(id, name)')
      .order('name', { ascending: true })
      .range(0, 499);

    if (typeof villageFilter === 'string') {
      query = query.eq('id', villageFilter);
    } else if (Array.isArray(villageFilter)) {
      if (villageFilter.length === 0) return [];
      query = query.in('id', villageFilter);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return ((data ?? []) as RawVillageRow[]).map(mapVillage);
  }

  async findVillageById(villageId: string): Promise<TallyVillageSummary | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('villages')
      .select('id, name, district_id, tps_count, districts(id, name)')
      .eq('id', villageId)
      .maybeSingle<RawVillageRow>();

    if (error) throw new Error(error.message);
    return data ? mapVillage(data) : null;
  }

  async listActiveCandidatesByVillageIds(villageIds: string[]): Promise<TallyCandidateSummary[]> {
    if (villageIds.length === 0) return [];
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('candidates')
      .select('id, village_id, ballot_number, full_name, is_active')
      .in('village_id', villageIds)
      .eq('is_active', true)
      .order('ballot_number', { ascending: true })
      .range(0, 999);

    if (error) throw new Error(error.message);
    return (data ?? []) as TallyCandidateSummary[];
  }

  async listSubmissionsByVillageIds(villageIds: string[]): Promise<TallySubmissionSummary[]> {
    if (villageIds.length === 0) return [];
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select(
        'id, village_id, tps_number, status, c1_photo_path, c1_uploaded_at, submitted_at, verified_at, updated_at',
      )
      .in('village_id', villageIds)
      .range(0, 1999);

    if (error) throw new Error(error.message);
    return (data ?? []) as TallySubmissionSummary[];
  }

  async findSubmission(villageId: string, tpsNumber: number): Promise<TpsSubmissionRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .select('*')
      .eq('village_id', villageId)
      .eq('tps_number', tpsNumber)
      .maybeSingle<TpsSubmissionRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async listVoteEntries(submissionId: string): Promise<TpsVoteEntryRow[]> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_vote_entries')
      .select('*')
      .eq('submission_id', submissionId)
      .range(0, 199);

    if (error) throw new Error(error.message);
    return (data ?? []) as TpsVoteEntryRow[];
  }

  async ensureDraftSubmission(params: {
    villageId: string;
    tpsNumber: number;
    operatorId: string;
    operatorName: string;
  }): Promise<{ ok: true; submission: TpsSubmissionRow; created: boolean } | { ok: false; locked: true }> {
    const supabase = createAdminClient();
    const existing = await this.findSubmission(params.villageId, params.tpsNumber);

    if (existing) {
      if (existing.status !== 'DRAFT') {
        return { ok: false, locked: true };
      }

      const { data: updated, error: updateError } = await supabase
        .from('tps_submissions')
        .update({
          operator_id: params.operatorId,
          operator_name_snapshot: params.operatorName,
        })
        .eq('id', existing.id)
        .eq('status', 'DRAFT')
        .select('*')
        .maybeSingle<TpsSubmissionRow>();

      if (updateError) throw new Error(updateError.message);
      if (!updated) return { ok: false, locked: true };
      return { ok: true, submission: updated, created: false };
    }

    const { data: inserted, error: insertError } = await supabase
      .from('tps_submissions')
      .insert({
        village_id: params.villageId,
        tps_number: params.tpsNumber,
        status: 'DRAFT' satisfies SubmissionWorkflowStatus,
        operator_id: params.operatorId,
        operator_name_snapshot: params.operatorName,
      })
      .select('*')
      .single<TpsSubmissionRow>();

    if (!insertError && inserted) {
      return { ok: true, submission: inserted, created: true };
    }

    if (isPgUniqueViolation(insertError)) {
      const raced = await this.findSubmission(params.villageId, params.tpsNumber);
      if (!raced || raced.status !== 'DRAFT') {
        return { ok: false, locked: true };
      }

      const { data: updated, error: updateError } = await supabase
        .from('tps_submissions')
        .update({
          operator_id: params.operatorId,
          operator_name_snapshot: params.operatorName,
        })
        .eq('id', raced.id)
        .eq('status', 'DRAFT')
        .select('*')
        .maybeSingle<TpsSubmissionRow>();

      if (updateError) throw new Error(updateError.message);
      if (!updated) return { ok: false, locked: true };
      return { ok: true, submission: updated, created: false };
    }

    throw new Error(insertError?.message ?? 'Gagal membuat draft penginputan TPS.');
  }

  async upsertVoteEntries(
    submissionId: string,
    entries: Array<{ candidate_id: string; votes: number }>,
  ): Promise<TpsVoteEntryRow[]> {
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

  async updateDraftC1Photo(params: {
    submissionId: string;
    c1PhotoPath: string;
    uploadedAt: string;
    operatorId: string;
    operatorName: string;
  }): Promise<TpsSubmissionRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .update({
        c1_photo_path: params.c1PhotoPath,
        c1_uploaded_at: params.uploadedAt,
        operator_id: params.operatorId,
        operator_name_snapshot: params.operatorName,
      })
      .eq('id', params.submissionId)
      .eq('status', 'DRAFT')
      .select('*')
      .maybeSingle<TpsSubmissionRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async markSubmissionSubmitted(params: {
    submissionId: string;
    submittedAt: string;
    operatorId: string;
    operatorName: string;
  }): Promise<TpsSubmissionRow | null> {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('tps_submissions')
      .update({
        status: 'MENUNGGU_VERIFIKASI' satisfies SubmissionWorkflowStatus,
        submitted_at: params.submittedAt,
        operator_id: params.operatorId,
        operator_name_snapshot: params.operatorName,
      })
      .eq('id', params.submissionId)
      .eq('status', 'DRAFT')
      .select('*')
      .maybeSingle<TpsSubmissionRow>();

    if (error) throw new Error(error.message);
    return data ?? null;
  }

  async countRecentOperatorActions(
    operatorId: string,
    actions: string[],
    sinceIso: string,
  ): Promise<number> {
    const supabase = createAdminClient();
    const { count, error } = await supabase
      .from('audit_logs')
      .select('id', { count: 'exact', head: true })
      .eq('actor_type', 'OPERATOR')
      .eq('actor_id', operatorId)
      .in('action', actions)
      .gte('created_at', sinceIso);

    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  async autoLockSpamOperator(params: {
    operatorId: string;
    nextTokenVersion: number;
    reason: string;
    lockedAtIso: string;
  }): Promise<void> {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from('operators')
      .update({
        is_active: false,
        token_version: params.nextTokenVersion,
        active_session_id: null,
        active_session_expires_at: null,
        spam_locked_at: params.lockedAtIso,
        spam_lock_reason: params.reason,
      })
      .eq('id', params.operatorId);

    if (error) {
      if (error.message?.includes('spam_locked_at')) {
        await supabase
          .from('operators')
          .update({
            is_active: false,
            token_version: params.nextTokenVersion,
            active_session_id: null,
            active_session_expires_at: null,
          })
          .eq('id', params.operatorId);
        return;
      }
      throw new Error(error.message);
    }
  }
}
