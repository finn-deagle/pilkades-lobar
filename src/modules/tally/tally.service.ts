import type { AuthenticatedOperator } from '@/lib/auth/guards';
import { recordAuditLog } from '@/modules/audit/audit.service';
import {
  C1_HARD_AUTOLOCK_LIMIT,
  C1_SOFT_LIMIT,
  C1_WINDOW_MS,
  DRAFT_HARD_AUTOLOCK_LIMIT,
  DRAFT_SOFT_LIMIT,
  DRAFT_WINDOW_MS,
  evaluateSpamThreshold,
} from '@/modules/tally/spam-guard';
import { C1StorageService } from '@/modules/tally/storage.service';
import type { SubmitTpsDTO, UpsertDraftDTO } from '@/modules/tally/tally.dto';
import {
  TallyRepository,
  type TallyCandidateSummary,
  type TallySubmissionSummary,
  type TallyVillageSummary,
} from '@/modules/tally/tally.repository';
import type { ApiErrorCode, ScheduleStatus, TpsStatus } from '@/shared/types/api';

type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ApiErrorCode; message: string; status: number };

export interface OperatorTpsListItem {
  tps_number: number;
  status: TpsStatus;
  submission_id: string | null;
  has_c1_photo: boolean;
  submitted_at: string | null;
  verified_at: string | null;
  updated_at: string | null;
}

export class TallyService {
  constructor(
    private readonly repo = new TallyRepository(),
    private readonly storage = new C1StorageService(),
  ) {}

  private async validateScopeAndVillage(
    operator: AuthenticatedOperator,
    villageId: string,
    tpsNumber: number,
  ): Promise<ServiceResult<{ village: TallyVillageSummary }>> {
    const assignedVillageIds = operator.assigned_village_ids ?? [];
    if (assignedVillageIds.length > 0) {
      if (!assignedVillageIds.includes(villageId)) {
        return {
          ok: false,
          code: 'FORBIDDEN',
          message: 'Anda hanya memiliki akses ke desa-desa yang ditugaskan.',
          status: 403,
        };
      }
    } else if (operator.village_id !== null && operator.village_id !== villageId) {
      return {
        ok: false,
        code: 'FORBIDDEN',
        message: 'Anda hanya memiliki akses ke desa yang ditugaskan.',
        status: 403,
      };
    }

    if (
      assignedVillageIds.length === 0 &&
      operator.tps_number !== null &&
      operator.tps_number !== tpsNumber
    ) {
      return {
        ok: false,
        code: 'FORBIDDEN',
        message: 'Anda hanya memiliki akses ke TPS yang ditugaskan.',
        status: 403,
      };
    }

    const village = await this.repo.findVillageById(villageId);
    if (!village) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Desa tidak ditemukan.',
        status: 404,
      };
    }

    if (tpsNumber < 1 || tpsNumber > village.tps_count) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: `Nomor TPS ${tpsNumber} melebihi jumlah TPS resmi Desa ${village.name} (${village.tps_count} TPS).`,
        status: 400,
      };
    }

    return { ok: true, data: { village } };
  }

  private async enforceOperatorWriteGuard(params: {
    operator: AuthenticatedOperator;
    windowMs: number;
    softLimit: number;
    hardAutoLockLimit: number;
    actions: string[];
    rateLimitedAction: string;
    rateLimitMessage: string;
    endpointLabel: string;
    autoLockReason: string;
    autoLockClientMessage: string;
    auditContext: Record<string, unknown>;
    ipAddress: string | null;
  }): Promise<{ ok: true } | { ok: false; code: ApiErrorCode; message: string; status: number }> {
    const windowStartIso = new Date(Date.now() - params.windowMs).toISOString();
    const recentCount = await this.repo.countRecentOperatorActions(
      params.operator.id,
      params.actions,
      windowStartIso,
    );
    const outcome = evaluateSpamThreshold(
      recentCount,
      params.softLimit,
      params.hardAutoLockLimit,
    );

    if (outcome === 'AUTO_LOCK') {
      await this.repo.autoLockSpamOperator({
        operatorId: params.operator.id,
        nextTokenVersion: params.operator.token_version + 1,
        reason: params.autoLockReason,
        lockedAtIso: new Date().toISOString(),
      });
      await recordAuditLog({
        actorType: 'OPERATOR',
        actorId: params.operator.id,
        actorName: params.operator.full_name,
        action: 'OPERATOR_SPAM_AUTOLOCKED',
        entityType: 'operators',
        entityId: params.operator.id,
        payload: {
          endpoint: params.endpointLabel,
          recent_count: recentCount,
          window_seconds: Math.round(params.windowMs / 1000),
          reason: params.autoLockReason,
          ...params.auditContext,
        },
        ipAddress: params.ipAddress,
      });
      return {
        ok: false,
        code: 'FORBIDDEN',
        message: params.autoLockClientMessage,
        status: 403,
      };
    }

    if (outcome === 'RATE_LIMITED') {
      await recordAuditLog({
        actorType: 'OPERATOR',
        actorId: params.operator.id,
        actorName: params.operator.full_name,
        action: params.rateLimitedAction,
        entityType: 'operators',
        entityId: params.operator.id,
        payload: {
          recent_count: recentCount,
          ...params.auditContext,
        },
        ipAddress: params.ipAddress,
      });
      return {
        ok: false,
        code: 'RATE_LIMITED',
        message: params.rateLimitMessage,
        status: 429,
      };
    }

    return { ok: true };
  }

  async getOperatorVillages(operator: AuthenticatedOperator, schedule: ScheduleStatus) {
    const assignedVillageIds = operator.assigned_village_ids ?? [];
    const villages =
      assignedVillageIds.length > 0
        ? await this.repo.listVillages(assignedVillageIds)
        : await this.repo.listVillages(operator.village_id ?? undefined);
    const villageIds = villages.map((v) => v.id);

    const [candidates, submissions] = await Promise.all([
      this.repo.listActiveCandidatesByVillageIds(villageIds),
      this.repo.listSubmissionsByVillageIds(villageIds),
    ]);

    const candidatesByVillage = new Map<string, TallyCandidateSummary[]>();
    for (const candidate of candidates) {
      const list = candidatesByVillage.get(candidate.village_id) ?? [];
      list.push(candidate);
      candidatesByVillage.set(candidate.village_id, list);
    }

    const submissionByKey = new Map<string, TallySubmissionSummary>();
    for (const sub of submissions) {
      submissionByKey.set(`${sub.village_id}:${sub.tps_number}`, sub);
    }

    const assignmentScope =
      assignedVillageIds.length > 0
        ? 'MULTI_VILLAGES'
        : operator.village_id && operator.tps_number !== null
          ? 'SINGLE_TPS'
          : operator.village_id
            ? 'SINGLE_VILLAGE'
            : 'ALL_VILLAGES';

    const mappedVillages = villages.map((village) => {
      const allowedTpsNumbers: number[] = [];
      if (assignedVillageIds.length === 0 && operator.tps_number !== null) {
        if (operator.tps_number >= 1 && operator.tps_number <= village.tps_count) {
          allowedTpsNumbers.push(operator.tps_number);
        }
      } else {
        for (let tps = 1; tps <= village.tps_count; tps += 1) {
          allowedTpsNumbers.push(tps);
        }
      }

      const tpsList: OperatorTpsListItem[] = allowedTpsNumbers.map((tpsNumber) => {
        const sub = submissionByKey.get(`${village.id}:${tpsNumber}`);
        return {
          tps_number: tpsNumber,
          status: sub ? sub.status : 'BELUM_DIISI',
          submission_id: sub?.id ?? null,
          has_c1_photo: Boolean(sub?.c1_photo_path),
          submitted_at: sub?.submitted_at ?? null,
          verified_at: sub?.verified_at ?? null,
          updated_at: sub?.updated_at ?? null,
        };
      });

      const villageCandidates = (candidatesByVillage.get(village.id) ?? []).map((c) => ({
        id: c.id,
        ballot_number: c.ballot_number,
        full_name: c.full_name,
      }));

      return {
        id: village.id,
        name: village.name,
        district_id: village.district_id,
        district_name: village.district_name,
        tps_count: village.tps_count,
        candidates: villageCandidates,
        tps_list: tpsList,
      };
    });

    return {
      operator: {
        id: operator.id,
        full_name: operator.full_name,
        village_id: operator.village_id,
        tps_number: operator.tps_number,
        assignment_scope: assignmentScope,
      },
      schedule_status: schedule,
      villages: mappedVillages,
    };
  }

  async getTpsDetail(
    operator: AuthenticatedOperator,
    schedule: ScheduleStatus,
    villageId: string,
    tpsNumber: number,
  ) {
    const scopeCheck = await this.validateScopeAndVillage(operator, villageId, tpsNumber);
    if (!scopeCheck.ok) return scopeCheck;

    const { village } = scopeCheck.data;
    const [candidates, submission] = await Promise.all([
      this.repo.listActiveCandidatesByVillageIds([village.id]),
      this.repo.findSubmission(village.id, tpsNumber),
    ]);

    const voteEntries = submission ? await this.repo.listVoteEntries(submission.id) : [];
    const votesByCandidateId = new Map<string, number>();
    for (const entry of voteEntries) {
      votesByCandidateId.set(entry.candidate_id, entry.votes);
    }

    const status: TpsStatus = submission?.status ?? 'BELUM_DIISI';
    const isSubmitted = status === 'MENUNGGU_VERIFIKASI' || status === 'TERVERIFIKASI';
    const isLocked = !schedule.is_open || isSubmitted;

    let lockReason: string | null = null;
    if (status === 'TERVERIFIKASI') {
      lockReason = 'Data TPS telah diverifikasi Admin dan dikunci permanen.';
    } else if (status === 'MENUNGGU_VERIFIKASI') {
      lockReason = 'Data TPS sudah disubmit final dan sedang menunggu verifikasi Admin.';
    } else if (!schedule.is_open) {
      lockReason = schedule.reason ?? 'Penginputan sedang terkunci di luar jadwal pelaksanaan.';
    }

    const c1PreviewUrl = submission?.c1_photo_path
      ? await this.storage.createSignedC1Url(submission.c1_photo_path)
      : null;

    const entries = candidates.map((candidate) => {
      const savedVotes = votesByCandidateId.get(candidate.id);
      return {
        candidate_id: candidate.id,
        ballot_number: candidate.ballot_number,
        full_name: candidate.full_name,
        votes: savedVotes ?? 0,
        has_saved_entry: savedVotes !== undefined,
      };
    });

    const totalVotes = entries.reduce((sum, item) => sum + item.votes, 0);

    return {
      ok: true as const,
      data: {
        village,
        tps_number: tpsNumber,
        status,
        is_locked: isLocked,
        lock_reason: lockReason,
        schedule_status: schedule,
        submission: submission
          ? {
              id: submission.id,
              status: submission.status,
              has_c1_photo: Boolean(submission.c1_photo_path),
              c1_preview_url: c1PreviewUrl,
              c1_uploaded_at: submission.c1_uploaded_at,
              submitted_at: submission.submitted_at,
              verified_at: submission.verified_at,
              admin_notes: submission.admin_notes,
              is_corrected_by_admin: submission.is_corrected_by_admin,
              updated_at: submission.updated_at,
            }
          : null,
        entries,
        total_votes: totalVotes,
      },
    };
  }

  async upsertDraft(
    dto: UpsertDraftDTO,
    operator: AuthenticatedOperator,
    ipAddress: string | null,
  ) {
    const scopeCheck = await this.validateScopeAndVillage(
      operator,
      dto.village_id,
      dto.tps_number,
    );
    if (!scopeCheck.ok) return scopeCheck;

    const spamCheck = await this.enforceOperatorWriteGuard({
      operator,
      windowMs: DRAFT_WINDOW_MS,
      softLimit: DRAFT_SOFT_LIMIT,
      hardAutoLockLimit: DRAFT_HARD_AUTOLOCK_LIMIT,
      actions: ['TPS_DRAFT_SAVED', 'TPS_DRAFT_RATE_LIMITED'],
      rateLimitedAction: 'TPS_DRAFT_RATE_LIMITED',
      rateLimitMessage: `Terlalu sering menyimpan draft (maksimal ${DRAFT_SOFT_LIMIT} kali per menit). Tunggu sebentar sebelum mencoba lagi.`,
      endpointLabel: 'PUT /api/v1/operator/tps/draft',
      autoLockReason: `Spam simpan draft berlebih (>${DRAFT_HARD_AUTOLOCK_LIMIT}x dalam 1 menit)`,
      autoLockClientMessage:
        'Akun dibekukan otomatis karena terdeteksi aktivitas spam berlebih saat menyimpan draft. Hubungi Admin untuk verifikasi & pemulihan akun.',
      auditContext: { village_id: dto.village_id, tps_number: dto.tps_number },
      ipAddress,
    });
    if (!spamCheck.ok) return spamCheck;

    const candidates = await this.repo.listActiveCandidatesByVillageIds([dto.village_id]);
    if (candidates.length === 0) {
      return {
        ok: false as const,
        code: 'VALIDATION_ERROR' as const,
        message: 'Desa ini belum memiliki calon aktif terdaftar.',
        status: 400,
      };
    }

    const candidateById = new Map(candidates.map((c) => [c.id, c]));
    for (const entry of dto.entries) {
      if (!candidateById.has(entry.candidate_id)) {
        return {
          ok: false as const,
          code: 'VALIDATION_ERROR' as const,
          message: 'Terdapat ID calon yang tidak valid atau bukan calon aktif desa ini.',
          status: 400,
        };
      }
    }

    const ensured = await this.repo.ensureDraftSubmission({
      villageId: dto.village_id,
      tpsNumber: dto.tps_number,
      operatorId: operator.id,
      operatorName: operator.full_name,
    });

    if (!ensured.ok) {
      return {
        ok: false as const,
        code: 'TPS_ALREADY_SUBMITTED' as const,
        message: 'Data TPS ini sudah disubmit final dan terkunci. Hubungi Admin jika perlu koreksi.',
        status: 409,
      };
    }

    await this.repo.upsertVoteEntries(ensured.submission.id, dto.entries);
    const allEntries = await this.repo.listVoteEntries(ensured.submission.id);
    const votesByCandidateId = new Map(allEntries.map((e) => [e.candidate_id, e.votes]));

    const mappedEntries = candidates.map((c) => ({
      candidate_id: c.id,
      ballot_number: c.ballot_number,
      full_name: c.full_name,
      votes: votesByCandidateId.get(c.id) ?? 0,
      has_saved_entry: votesByCandidateId.has(c.id),
    }));

    const totalVotes = mappedEntries.reduce((sum, item) => sum + item.votes, 0);
    const savedAt = new Date().toISOString();

    await recordAuditLog({
      actorType: 'OPERATOR',
      actorId: operator.id,
      actorName: operator.full_name,
      action: 'TPS_DRAFT_SAVED',
      entityType: 'tps_submissions',
      entityId: ensured.submission.id,
      payload: {
        village_id: dto.village_id,
        tps_number: dto.tps_number,
        entries_count: dto.entries.length,
        total_votes: totalVotes,
        is_new_draft: ensured.created,
      },
      ipAddress,
    });

    return {
      ok: true as const,
      data: {
        submission_id: ensured.submission.id,
        village_id: dto.village_id,
        tps_number: dto.tps_number,
        status: 'DRAFT' as const,
        total_votes: totalVotes,
        entries: mappedEntries,
        saved_at: savedAt,
      },
    };
  }

  async uploadC1Photo(
    params: { villageId: string; tpsNumber: number; bytes: Uint8Array },
    operator: AuthenticatedOperator,
    ipAddress: string | null,
  ) {
    const scopeCheck = await this.validateScopeAndVillage(
      operator,
      params.villageId,
      params.tpsNumber,
    );
    if (!scopeCheck.ok) return scopeCheck;

    const preCheck = await this.repo.findSubmission(params.villageId, params.tpsNumber);
    if (preCheck && preCheck.status !== 'DRAFT') {
      return {
        ok: false as const,
        code: 'TPS_ALREADY_SUBMITTED' as const,
        message: 'Data TPS ini sudah disubmit final dan terkunci. Foto Form C1 tidak dapat diubah.',
        status: 409,
      };
    }

    const spamCheck = await this.enforceOperatorWriteGuard({
      operator,
      windowMs: C1_WINDOW_MS,
      softLimit: C1_SOFT_LIMIT,
      hardAutoLockLimit: C1_HARD_AUTOLOCK_LIMIT,
      actions: ['TPS_C1_UPLOADED', 'TPS_C1_RATE_LIMITED'],
      rateLimitedAction: 'TPS_C1_RATE_LIMITED',
      rateLimitMessage: `Terlalu banyak percobaan unggah foto Form C1 (maksimal ${C1_SOFT_LIMIT} kali per 10 menit). Silakan tunggu sebentar.`,
      endpointLabel: 'POST /api/v1/operator/tps/c1-upload',
      autoLockReason: `Spam unggah foto Form C1 berlebih (>${C1_HARD_AUTOLOCK_LIMIT}x dalam 10 menit)`,
      autoLockClientMessage:
        'Akun dibekukan otomatis karena terdeteksi aktivitas spam berlebih saat mengunggah foto Form C1. Hubungi Admin untuk verifikasi & pemulihan akun.',
      auditContext: { village_id: params.villageId, tps_number: params.tpsNumber },
      ipAddress,
    });
    if (!spamCheck.ok) return spamCheck;

    const uploaded = await this.storage.uploadC1Image(params);
    if (!uploaded.ok) return uploaded;

    const ensured = await this.repo.ensureDraftSubmission({
      villageId: params.villageId,
      tpsNumber: params.tpsNumber,
      operatorId: operator.id,
      operatorName: operator.full_name,
    });

    if (!ensured.ok) {
      await this.storage.removeC1Image(uploaded.path);
      return {
        ok: false as const,
        code: 'TPS_ALREADY_SUBMITTED' as const,
        message: 'Data TPS ini sudah disubmit final dan terkunci.',
        status: 409,
      };
    }

    const previousPath = ensured.submission.c1_photo_path;
    const uploadedAt = new Date().toISOString();

    const updated = await this.repo.updateDraftC1Photo({
      submissionId: ensured.submission.id,
      c1PhotoPath: uploaded.path,
      uploadedAt,
      operatorId: operator.id,
      operatorName: operator.full_name,
    });

    if (!updated) {
      await this.storage.removeC1Image(uploaded.path);
      return {
        ok: false as const,
        code: 'TPS_ALREADY_SUBMITTED' as const,
        message: 'Data TPS berubah status menjadi terkunci saat proses unggah berlangsung.',
        status: 409,
      };
    }

    if (previousPath && previousPath !== uploaded.path) {
      await this.storage.removeC1Image(previousPath);
    }

    const c1PreviewUrl = await this.storage.createSignedC1Url(uploaded.path);

    await recordAuditLog({
      actorType: 'OPERATOR',
      actorId: operator.id,
      actorName: operator.full_name,
      action: 'TPS_C1_UPLOADED',
      entityType: 'tps_submissions',
      entityId: updated.id,
      payload: {
        village_id: params.villageId,
        tps_number: params.tpsNumber,
        mime: uploaded.mime,
        size_bytes: uploaded.sizeBytes,
        replaced_previous: Boolean(previousPath),
      },
      ipAddress,
    });

    return {
      ok: true as const,
      data: {
        submission_id: updated.id,
        village_id: params.villageId,
        tps_number: params.tpsNumber,
        status: 'DRAFT' as const,
        has_c1_photo: true,
        c1_uploaded_at: uploadedAt,
        c1_preview_url: c1PreviewUrl,
        mime: uploaded.mime,
        size_bytes: uploaded.sizeBytes,
      },
    };
  }

  async submitFinal(
    dto: SubmitTpsDTO,
    operator: AuthenticatedOperator,
    ipAddress: string | null,
  ) {
    const scopeCheck = await this.validateScopeAndVillage(
      operator,
      dto.village_id,
      dto.tps_number,
    );
    if (!scopeCheck.ok) return scopeCheck;

    const spamCheck = await this.enforceOperatorWriteGuard({
      operator,
      windowMs: DRAFT_WINDOW_MS,
      softLimit: DRAFT_SOFT_LIMIT,
      hardAutoLockLimit: DRAFT_HARD_AUTOLOCK_LIMIT,
      actions: ['TPS_DRAFT_SAVED', 'TPS_DRAFT_RATE_LIMITED'],
      rateLimitedAction: 'TPS_DRAFT_RATE_LIMITED',
      rateLimitMessage: `Terlalu sering menyimpan draft (maksimal ${DRAFT_SOFT_LIMIT} kali per menit). Tunggu sebentar sebelum mencoba lagi.`,
      endpointLabel: 'PUT /api/v1/operator/tps/draft',
      autoLockReason: `Spam simpan draft berlebih (>${DRAFT_HARD_AUTOLOCK_LIMIT}x dalam 1 menit)`,
      autoLockClientMessage:
        'Akun dibekukan otomatis karena terdeteksi aktivitas spam berlebih saat menyimpan draft. Hubungi Admin untuk verifikasi & pemulihan akun.',
      auditContext: { village_id: dto.village_id, tps_number: dto.tps_number },
      ipAddress,
    });
    if (!spamCheck.ok) return spamCheck;

    const submission = await this.repo.findSubmission(dto.village_id, dto.tps_number);
    if (!submission) {
      return {
        ok: false as const,
        code: 'VALIDATION_ERROR' as const,
        message: 'Simpan data suara dan unggah foto Form C1 terlebih dahulu sebelum Submit Final.',
        status: 400,
      };
    }

    if (submission.status !== 'DRAFT') {
      return {
        ok: false as const,
        code: 'TPS_ALREADY_SUBMITTED' as const,
        message: 'Data TPS ini sudah disubmit final dan terkunci.',
        status: 409,
      };
    }

    if (!submission.c1_photo_path) {
      return {
        ok: false as const,
        code: 'C1_PHOTO_REQUIRED' as const,
        message: 'Foto bukti Form C1 wajib diunggah sebelum Submit Final.',
        status: 400,
      };
    }

    const [activeCandidates, voteEntries] = await Promise.all([
      this.repo.listActiveCandidatesByVillageIds([dto.village_id]),
      this.repo.listVoteEntries(submission.id),
    ]);

    if (activeCandidates.length === 0) {
      return {
        ok: false as const,
        code: 'VALIDATION_ERROR' as const,
        message: 'Desa ini belum memiliki calon aktif terdaftar.',
        status: 400,
      };
    }

    const entryMap = new Map(voteEntries.map((e) => [e.candidate_id, e.votes]));
    const missingCandidates = activeCandidates.filter((c) => !entryMap.has(c.id));
    if (missingCandidates.length > 0) {
      return {
        ok: false as const,
        code: 'VALIDATION_ERROR' as const,
        message: `Masih ada ${missingCandidates.length} calon yang jumlah suaranya belum disimpan (No. Urut ${missingCandidates.map((c) => c.ballot_number).join(', ')}).`,
        status: 400,
      };
    }

    const submittedAt = new Date().toISOString();
    const updated = await this.repo.markSubmissionSubmitted({
      submissionId: submission.id,
      submittedAt,
      operatorId: operator.id,
      operatorName: operator.full_name,
    });

    if (!updated) {
      return {
        ok: false as const,
        code: 'TPS_ALREADY_SUBMITTED' as const,
        message: 'Data TPS ini sudah disubmit final dan terkunci.',
        status: 409,
      };
    }

    const totalVotes = activeCandidates.reduce(
      (sum, candidate) => sum + (entryMap.get(candidate.id) ?? 0),
      0,
    );

    await recordAuditLog({
      actorType: 'OPERATOR',
      actorId: operator.id,
      actorName: operator.full_name,
      action: 'TPS_SUBMITTED_FINAL',
      entityType: 'tps_submissions',
      entityId: updated.id,
      payload: {
        village_id: dto.village_id,
        tps_number: dto.tps_number,
        entries_count: activeCandidates.length,
        total_votes: totalVotes,
        submitted_at: submittedAt,
      },
      ipAddress,
    });

    return {
      ok: true as const,
      data: {
        submission_id: updated.id,
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        status: updated.status,
        submitted_at: updated.submitted_at,
        total_votes: totalVotes,
        is_locked: true,
      },
    };
  }
}
