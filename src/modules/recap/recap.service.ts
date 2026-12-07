import { getSystemScheduleContext } from '@/lib/auth/guards';
import { RecapRepository } from '@/modules/recap/recap.repository';
import type { ApiErrorCode, TpsStatus } from '@/shared/types/api';
import type { VillageCandidateRecapRow } from '@/shared/types/database';

export type PublicDataStatus = 'VALID' | 'SEMENTARA' | 'BELUM_ADA_DATA';
export type PublicWinnerStatusFilter = 'ALL' | 'VALID' | 'SEMENTARA';

export interface PublicLeadingCandidate {
  candidate_id: string;
  ballot_number: number;
  full_name: string;
  verified_votes: number;
  provisional_votes: number;
  total_votes: number;
}

type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ApiErrorCode; message: string; status: number };

function toInt(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.trunc(num);
}

function roundPercent(part: number, total: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function getCandidateTotal(row: VillageCandidateRecapRow): number {
  return toInt(row.verified_votes) + toInt(row.provisional_votes);
}

function toCandidateSnapshot(row: VillageCandidateRecapRow): PublicLeadingCandidate {
  const verifiedVotes = toInt(row.verified_votes);
  const provisionalVotes = toInt(row.provisional_votes);
  return {
    candidate_id: row.candidate_id,
    ballot_number: row.ballot_number,
    full_name: row.candidate_name,
    verified_votes: verifiedVotes,
    provisional_votes: provisionalVotes,
    total_votes: verifiedVotes + provisionalVotes,
  };
}

export function pickLeader(
  candidates: VillageCandidateRecapRow[],
  mode: 'verified' | 'total',
): {
  leading_candidate: PublicLeadingCandidate | null;
  runner_up_candidate: PublicLeadingCandidate | null;
  vote_margin: number | null;
  is_tie: boolean;
} {
  if (candidates.length === 0) {
    return {
      leading_candidate: null,
      runner_up_candidate: null,
      vote_margin: null,
      is_tie: false,
    };
  }

  const getScore = (row: VillageCandidateRecapRow) =>
    mode === 'verified' ? toInt(row.verified_votes) : getCandidateTotal(row);

  const sorted = [...candidates].sort((a, b) => {
    const diff = getScore(b) - getScore(a);
    if (diff !== 0) return diff;
    return a.ballot_number - b.ballot_number;
  });

  const top = sorted[0];
  const topScore = getScore(top);
  if (topScore <= 0) {
    return {
      leading_candidate: null,
      runner_up_candidate: null,
      vote_margin: null,
      is_tie: false,
    };
  }

  const runnerUp = sorted.length > 1 ? sorted[1] : null;
  const voteMargin = runnerUp ? topScore - getScore(runnerUp) : null;
  const isTie = voteMargin === 0;

  return {
    leading_candidate: toCandidateSnapshot(top),
    runner_up_candidate: runnerUp ? toCandidateSnapshot(runnerUp) : null,
    vote_margin: voteMargin,
    is_tie: isTie,
  };
}

export class RecapService {
  constructor(private readonly repo = new RecapRepository()) {}

  async getPublicSummary() {
    const [villages, candidates, districts, lastUpdatedAt, scheduleCtx] = await Promise.all([
      this.repo.listVillageProgressSummaries(),
      this.repo.listCandidateRecaps(),
      this.repo.listDistricts(),
      this.repo.findLatestUpdateTimestamp(),
      getSystemScheduleContext(),
    ]);

    const visibleCandidates = candidates.filter(
      (c) => c.is_active || getCandidateTotal(c) > 0,
    );

    let finalValidVillages = 0;
    let provisionalVillages = 0;
    let notStartedVillages = 0;
    let totalTps = 0;
    let verifiedTps = 0;
    let pendingTps = 0;
    let draftTps = 0;
    let enteredTps = 0;

    for (const v of villages) {
      const tpsCount = toInt(v.tps_count);
      const vVerified = toInt(v.verified_tps_count);
      const vPending = toInt(v.pending_tps_count);
      const vDraft = toInt(v.draft_tps_count);
      const vEntered = toInt(v.entered_tps_count);

      totalTps += tpsCount;
      verifiedTps += vVerified;
      pendingTps += vPending;
      draftTps += vDraft;
      enteredTps += vEntered;

      if (v.is_final_valid) {
        finalValidVillages += 1;
      } else if (vEntered > 0) {
        provisionalVillages += 1;
      } else {
        notStartedVillages += 1;
      }
    }

    let totalVerifiedVotes = 0;
    let totalProvisionalVotes = 0;
    for (const c of visibleCandidates) {
      totalVerifiedVotes += toInt(c.verified_votes);
      totalProvisionalVotes += toInt(c.provisional_votes);
    }

    return {
      total_districts: districts.length,
      total_villages: villages.length,
      final_valid_villages: finalValidVillages,
      provisional_villages: provisionalVillages,
      not_started_villages: notStartedVillages,
      total_tps: totalTps,
      verified_tps: verifiedTps,
      pending_tps: pendingTps,
      draft_tps: draftTps,
      entered_tps: enteredTps,
      empty_tps: Math.max(0, totalTps - enteredTps),
      total_candidates: visibleCandidates.length,
      total_verified_votes: totalVerifiedVotes,
      total_provisional_votes: totalProvisionalVotes,
      total_votes: totalVerifiedVotes + totalProvisionalVotes,
      schedule_status: scheduleCtx.schedule,
      last_updated_at: lastUpdatedAt,
      districts,
    };
  }

  async getPublicWinners(query: {
    district_id?: string;
    search?: string;
    status: PublicWinnerStatusFilter;
  }) {
    const [villages, candidates, districts] = await Promise.all([
      this.repo.listVillageProgressSummaries(query.district_id),
      this.repo.listCandidateRecaps({ districtId: query.district_id }),
      this.repo.listDistricts(),
    ]);

    const candidatesByVillage = new Map<string, VillageCandidateRecapRow[]>();
    for (const c of candidates) {
      if (!c.is_active && getCandidateTotal(c) === 0) continue;
      const list = candidatesByVillage.get(c.village_id) ?? [];
      list.push(c);
      candidatesByVillage.set(c.village_id, list);
    }

    const mapped = villages.map((v) => {
      const villageCandidates = candidatesByVillage.get(v.village_id) ?? [];
      const verifiedTps = toInt(v.verified_tps_count);
      const enteredTps = toInt(v.entered_tps_count);
      const pendingTps = toInt(v.pending_tps_count);
      const draftTps = toInt(v.draft_tps_count);
      const tpsCount = toInt(v.tps_count);

      const totalVerifiedVotes = villageCandidates.reduce(
        (sum, c) => sum + toInt(c.verified_votes),
        0,
      );
      const totalProvisionalVotes = villageCandidates.reduce(
        (sum, c) => sum + toInt(c.provisional_votes),
        0,
      );
      const totalVotes = totalVerifiedVotes + totalProvisionalVotes;

      let dataStatus: PublicDataStatus = 'BELUM_ADA_DATA';
      if (v.is_final_valid) {
        dataStatus = 'VALID';
      } else if (enteredTps > 0 || totalVotes > 0) {
        dataStatus = 'SEMENTARA';
      }

      const leaderMode: 'verified' | 'total' = v.is_final_valid ? 'verified' : 'total';
      const { leading_candidate, runner_up_candidate, vote_margin, is_tie } = pickLeader(
        villageCandidates,
        leaderMode,
      );

      return {
        village_id: v.village_id,
        district_id: v.district_id,
        district_name: v.district_name,
        village_name: v.village_name,
        tps_count: tpsCount,
        verified_tps_count: verifiedTps,
        provisional_tps_count: enteredTps,
        pending_tps_count: pendingTps,
        draft_tps_count: draftTps,
        candidates_count: villageCandidates.length,
        total_verified_votes: totalVerifiedVotes,
        total_provisional_votes: totalProvisionalVotes,
        total_votes: totalVotes,
        data_status: dataStatus,
        leading_candidate,
        runner_up_candidate,
        vote_margin,
        is_tie,
      };
    });

    const searchTerm = query.search?.trim().toLowerCase() ?? '';
    const searchScoped = searchTerm
      ? mapped.filter(
          (item) =>
            item.village_name.toLowerCase().includes(searchTerm) ||
            item.district_name.toLowerCase().includes(searchTerm) ||
            (item.leading_candidate?.full_name.toLowerCase().includes(searchTerm) ?? false),
        )
      : mapped;

    const counts = {
      all: searchScoped.length,
      valid: searchScoped.filter((i) => i.data_status === 'VALID').length,
      sementara: searchScoped.filter((i) => i.data_status === 'SEMENTARA').length,
      belum_ada_data: searchScoped.filter((i) => i.data_status === 'BELUM_ADA_DATA').length,
    };

    const filtered = searchScoped.filter((item) => {
      if (query.status === 'VALID') return item.data_status === 'VALID';
      if (query.status === 'SEMENTARA') return item.data_status === 'SEMENTARA';
      return true;
    });

    filtered.sort((a, b) => {
      const rank = (s: PublicDataStatus) =>
        s === 'VALID' ? 0 : s === 'SEMENTARA' ? 1 : 2;
      const rankDiff = rank(a.data_status) - rank(b.data_status);
      if (rankDiff !== 0) return rankDiff;
      return a.village_name.localeCompare(b.village_name, 'id');
    });

    return {
      counts,
      districts,
      winners: filtered,
    };
  }

  async getVillageRecap(villageId: string): Promise<ServiceResult<unknown>> {
    const [progress, candidates, tpsRows, scheduleCtx] = await Promise.all([
      this.repo.findVillageProgressById(villageId),
      this.repo.listCandidateRecaps({ villageId }),
      this.repo.listPublicTpsStatusesByVillageId(villageId),
      getSystemScheduleContext(),
    ]);

    if (!progress) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Data desa tidak ditemukan.',
        status: 404,
      };
    }

    const visibleCandidates = candidates.filter(
      (c) => c.is_active || getCandidateTotal(c) > 0,
    );

    const totalVerifiedVotes = visibleCandidates.reduce(
      (sum, c) => sum + toInt(c.verified_votes),
      0,
    );
    const totalProvisionalVotes = visibleCandidates.reduce(
      (sum, c) => sum + toInt(c.provisional_votes),
      0,
    );
    const totalVotes = totalVerifiedVotes + totalProvisionalVotes;

    const enteredTpsCount = toInt(progress.entered_tps_count);
    let dataStatus: PublicDataStatus = 'BELUM_ADA_DATA';
    if (progress.is_final_valid) {
      dataStatus = 'VALID';
    } else if (enteredTpsCount > 0 || totalVotes > 0) {
      dataStatus = 'SEMENTARA';
    }

    const candidateBreakdown = visibleCandidates.map((c) => {
      const verifiedVotes = toInt(c.verified_votes);
      const provisionalVotes = toInt(c.provisional_votes);
      const candidateTotalVotes = verifiedVotes + provisionalVotes;
      return {
        candidate_id: c.candidate_id,
        ballot_number: c.ballot_number,
        full_name: c.candidate_name,
        is_active: c.is_active,
        verified_votes: verifiedVotes,
        provisional_votes: provisionalVotes,
        total_votes: candidateTotalVotes,
        verified_percentage: roundPercent(verifiedVotes, totalVerifiedVotes),
        provisional_percentage: roundPercent(provisionalVotes, totalProvisionalVotes),
        total_percentage: roundPercent(candidateTotalVotes, totalVotes),
      };
    });

    const tpsByNumber = new Map(tpsRows.map((r) => [r.tps_number, r]));
    const tpsCount = toInt(progress.tps_count);
    const tpsStatuses: Array<{
      tps_number: number;
      status: TpsStatus;
      submitted_at: string | null;
      verified_at: string | null;
    }> = [];

    let lastUpdatedAt: string | null = null;
    for (const row of tpsRows) {
      if (!lastUpdatedAt || row.updated_at > lastUpdatedAt) {
        lastUpdatedAt = row.updated_at;
      }
    }

    for (let tps = 1; tps <= tpsCount; tps += 1) {
      const row = tpsByNumber.get(tps);
      tpsStatuses.push({
        tps_number: tps,
        status: row ? row.status : 'BELUM_DIISI',
        submitted_at: row?.submitted_at ?? null,
        verified_at: row?.verified_at ?? null,
      });
    }

    const leaderMode: 'verified' | 'total' = progress.is_final_valid ? 'verified' : 'total';
    const { leading_candidate, is_tie } = pickLeader(visibleCandidates, leaderMode);

    return {
      ok: true,
      data: {
        village: {
          village_id: progress.village_id,
          village_name: progress.village_name,
          district_id: progress.district_id,
          district_name: progress.district_name,
          tps_count: tpsCount,
          draft_tps_count: toInt(progress.draft_tps_count),
          pending_tps_count: toInt(progress.pending_tps_count),
          verified_tps_count: toInt(progress.verified_tps_count),
          entered_tps_count: enteredTpsCount,
          is_final_valid: progress.is_final_valid,
        },
        data_status: dataStatus,
        totals: {
          total_verified_votes: totalVerifiedVotes,
          total_provisional_votes: totalProvisionalVotes,
          total_votes: totalVotes,
        },
        leading_candidate,
        is_tie,
        candidates: candidateBreakdown,
        tps_statuses: tpsStatuses,
        schedule_status: scheduleCtx.schedule,
        last_updated_at: lastUpdatedAt,
      },
    };
  }
}
