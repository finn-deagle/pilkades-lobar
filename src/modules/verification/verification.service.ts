import { recordAuditLog } from '@/modules/audit/audit.service';
import { C1StorageService } from '@/modules/tally/storage.service';
import type {
  ApproveSubmissionDTO,
  CorrectSubmissionDTO,
  ListVerificationsQueryDTO,
  MonitoringVillagesQueryDTO,
  ReopenSubmissionDTO,
} from '@/modules/verification/verification.dto';
import {
  VerificationRepository,
  type MonitoringSubmissionSummary,
} from '@/modules/verification/verification.repository';
import type { ApiErrorCode, TpsStatus } from '@/shared/types/api';
import type { AdminProfileRow } from '@/shared/types/database';

type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ApiErrorCode; message: string; status: number };

export interface MonitoringTpsGridCell {
  tps_number: number;
  status: TpsStatus;
  submission_id: string | null;
  has_c1_photo: boolean;
  submitted_at: string | null;
  verified_at: string | null;
}

export class VerificationService {
  constructor(
    private readonly repo = new VerificationRepository(),
    private readonly storage = new C1StorageService(),
  ) {}

  private async resolveDistrictVillageIds(
    districtId?: string | null,
  ): Promise<string[] | undefined> {
    if (!districtId) return undefined;
    return this.repo.listVillageIdsByDistrictId(districtId);
  }

  async listVerifications(query: ListVerificationsQueryDTO) {
    const districtVillageIds = await this.resolveDistrictVillageIds(query.district_id);

    const [{ items, total }, meta, globalMeta, districts] = await Promise.all([
      this.repo.listSubmissions({
        status: query.status,
        sort: query.sort,
        villageId: query.village_id,
        villageIds: districtVillageIds,
        page: query.page,
        limit: query.limit,
      }),
      this.repo.countSubmissionsByStatus(districtVillageIds),
      districtVillageIds !== undefined
        ? this.repo.countSubmissionsByStatus()
        : Promise.resolve(null),
      this.repo.listDistricts(),
    ]);

    const submissionIds = items.map((item) => item.submission.id);
    const voteEntries = await this.repo.listVoteEntriesBySubmissionIds(submissionIds);

    const totalsBySubmission = new Map<string, number>();
    for (const entry of voteEntries) {
      totalsBySubmission.set(
        entry.submission_id,
        (totalsBySubmission.get(entry.submission_id) ?? 0) + entry.votes,
      );
    }

    const mappedItems = items.map(({ submission, village }) => ({
      submission_id: submission.id,
      village_id: submission.village_id,
      village_name: village.name,
      district_id: village.district_id,
      district_name: village.district_name,
      tps_number: submission.tps_number,
      tps_count: village.tps_count,
      status: submission.status,
      has_c1_photo: Boolean(submission.c1_photo_path),
      c1_uploaded_at: submission.c1_uploaded_at,
      operator_name_snapshot: submission.operator_name_snapshot,
      submitted_at: submission.submitted_at,
      verified_at: submission.verified_at,
      admin_notes: submission.admin_notes,
      is_corrected_by_admin: submission.is_corrected_by_admin,
      total_votes: totalsBySubmission.get(submission.id) ?? 0,
      updated_at: submission.updated_at,
    }));

    return {
      items: mappedItems,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        total_pages: Math.max(1, Math.ceil(total / query.limit)),
      },
      meta,
      global_meta: globalMeta ?? meta,
      districts,
    };
  }

  async getSubmissionDetail(
    submissionId: string,
    districtId?: string,
  ): Promise<ServiceResult<unknown>> {
    const found = await this.repo.findSubmissionDetailById(submissionId);
    if (!found) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Data pengajuan TPS tidak ditemukan.',
        status: 404,
      };
    }

    const districtVillageIds = await this.resolveDistrictVillageIds(districtId);
    const { submission, village } = found;
    const [
      candidates,
      voteEntries,
      auditLogs,
      verifiedByName,
      nextSubmissionId,
      meta,
      globalMeta,
      c1SignedUrl,
    ] = await Promise.all([
      this.repo.listCandidatesByVillageId(submission.village_id),
      this.repo.listVoteEntriesBySubmissionIds([submission.id]),
      this.repo.listAuditLogsBySubmissionId(submission.id),
      submission.verified_by ? this.repo.findAdminNameById(submission.verified_by) : Promise.resolve(null),
      this.repo.findNextPendingSubmissionId(submission.id, districtVillageIds),
      this.repo.countSubmissionsByStatus(districtVillageIds),
      districtVillageIds !== undefined
        ? this.repo.countSubmissionsByStatus()
        : Promise.resolve(null),
      submission.c1_photo_path
        ? this.storage.createSignedC1Url(submission.c1_photo_path)
        : Promise.resolve(null),
    ]);

    const votesByCandidateId = new Map(voteEntries.map((e) => [e.candidate_id, e.votes]));
    const visibleCandidates = candidates.filter(
      (c) => c.is_active || votesByCandidateId.has(c.id),
    );

    const entries = visibleCandidates.map((candidate) => {
      const savedVotes = votesByCandidateId.get(candidate.id);
      return {
        candidate_id: candidate.id,
        ballot_number: candidate.ballot_number,
        full_name: candidate.full_name,
        is_active: candidate.is_active,
        votes: savedVotes ?? 0,
        has_saved_entry: savedVotes !== undefined,
      };
    });

    const totalVotes = entries.reduce((sum, item) => sum + item.votes, 0);

    return {
      ok: true,
      data: {
        submission: {
          id: submission.id,
          village_id: submission.village_id,
          tps_number: submission.tps_number,
          status: submission.status,
          has_c1_photo: Boolean(submission.c1_photo_path),
          c1_signed_url: c1SignedUrl,
          c1_uploaded_at: submission.c1_uploaded_at,
          operator_id: submission.operator_id,
          operator_name_snapshot: submission.operator_name_snapshot,
          submitted_at: submission.submitted_at,
          verified_by: submission.verified_by,
          verified_by_name: verifiedByName,
          verified_at: submission.verified_at,
          admin_notes: submission.admin_notes,
          is_corrected_by_admin: submission.is_corrected_by_admin,
          created_at: submission.created_at,
          updated_at: submission.updated_at,
        },
        village,
        entries,
        total_votes: totalVotes,
        audit_logs: auditLogs,
        next_submission_id: nextSubmissionId,
        meta,
        global_meta: globalMeta ?? meta,
      },
    };
  }

  async approveSubmission(
    submissionId: string,
    dto: ApproveSubmissionDTO,
    admin: AdminProfileRow,
    ipAddress: string | null,
  ): Promise<ServiceResult<unknown>> {
    const found = await this.repo.findSubmissionDetailById(submissionId);
    if (!found) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Data pengajuan TPS tidak ditemukan.',
        status: 404,
      };
    }

    const { submission } = found;
    if (submission.status === 'TERVERIFIKASI') {
      return {
        ok: false,
        code: 'CONFLICT',
        message: 'Data TPS ini sudah berstatus TERVERIFIKASI.',
        status: 409,
      };
    }

    if (submission.status !== 'MENUNGGU_VERIFIKASI') {
      return {
        ok: false,
        code: 'CONFLICT',
        message: 'Hanya TPS berstatus MENUNGGU_VERIFIKASI yang dapat langsung disetujui.',
        status: 409,
      };
    }

    if (!submission.c1_photo_path) {
      return {
        ok: false,
        code: 'C1_PHOTO_REQUIRED',
        message: 'Foto bukti Form C1 belum tersedia untuk TPS ini.',
        status: 400,
      };
    }

    const verifiedAt = new Date().toISOString();
    const notesValue = dto.admin_notes !== undefined ? dto.admin_notes : submission.admin_notes;

    const updated = await this.repo.approveSubmission({
      submissionId: submission.id,
      adminId: admin.id,
      adminNotes: notesValue ?? null,
      verifiedAt,
    });

    if (!updated) {
      return {
        ok: false,
        code: 'CONFLICT',
        message: 'Status pengajuan TPS berubah saat proses verifikasi berlangsung.',
        status: 409,
      };
    }

    const districtVillageIds = await this.resolveDistrictVillageIds(dto.district_id);
    const [nextSubmissionId, meta, globalMeta] = await Promise.all([
      this.repo.findNextPendingSubmissionId(updated.id, districtVillageIds),
      this.repo.countSubmissionsByStatus(districtVillageIds),
      districtVillageIds !== undefined
        ? this.repo.countSubmissionsByStatus()
        : Promise.resolve(null),
    ]);

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'TPS_VERIFIED_APPROVED',
      entityType: 'tps_submissions',
      entityId: updated.id,
      payload: {
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        admin_notes: updated.admin_notes,
        verified_at: verifiedAt,
      },
      ipAddress,
    });

    return {
      ok: true,
      data: {
        submission_id: updated.id,
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        status: updated.status,
        verified_at: updated.verified_at,
        verified_by: updated.verified_by,
        admin_notes: updated.admin_notes,
        next_submission_id: nextSubmissionId,
        meta,
        global_meta: globalMeta ?? meta,
      },
    };
  }

  async reopenSubmissionToDraft(
    submissionId: string,
    dto: ReopenSubmissionDTO,
    admin: AdminProfileRow,
    ipAddress: string | null,
  ): Promise<ServiceResult<unknown>> {
    const found = await this.repo.findSubmissionDetailById(submissionId);
    if (!found) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Data pengajuan TPS tidak ditemukan.',
        status: 404,
      };
    }

    const { submission } = found;
    if (submission.status !== 'MENUNGGU_VERIFIKASI') {
      return {
        ok: false,
        code: 'CONFLICT',
        message:
          submission.status === 'TERVERIFIKASI'
            ? 'TPS sudah berstatus TERVERIFIKASI. Gunakan fitur Koreksi Admin jika ada perubahan.'
            : 'TPS ini sudah berstatus DRAFT.',
        status: 409,
      };
    }

    const updated = await this.repo.reopenSubmissionToDraft({
      submissionId: submission.id,
      adminNotes: dto.admin_notes,
    });

    if (!updated) {
      return {
        ok: false,
        code: 'CONFLICT',
        message: 'Status pengajuan TPS berubah saat proses pengembalian berlangsung.',
        status: 409,
      };
    }

    const districtVillageIds = await this.resolveDistrictVillageIds(dto.district_id);
    const [nextSubmissionId, meta, globalMeta] = await Promise.all([
      this.repo.findNextPendingSubmissionId(updated.id, districtVillageIds),
      this.repo.countSubmissionsByStatus(districtVillageIds),
      districtVillageIds !== undefined
        ? this.repo.countSubmissionsByStatus()
        : Promise.resolve(null),
    ]);

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'TPS_REOPENED_TO_DRAFT',
      entityType: 'tps_submissions',
      entityId: updated.id,
      payload: {
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        previous_status: submission.status,
        new_status: updated.status,
        admin_notes: updated.admin_notes,
      },
      ipAddress,
    });

    return {
      ok: true,
      data: {
        submission_id: updated.id,
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        status: updated.status,
        admin_notes: updated.admin_notes,
        next_submission_id: nextSubmissionId,
        meta,
        global_meta: globalMeta ?? meta,
      },
    };
  }

  async correctSubmission(
    submissionId: string,
    dto: CorrectSubmissionDTO,
    fileBytes: Uint8Array | null,
    admin: AdminProfileRow,
    ipAddress: string | null,
  ): Promise<ServiceResult<unknown>> {
    const found = await this.repo.findSubmissionDetailById(submissionId);
    if (!found) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Data pengajuan TPS tidak ditemukan.',
        status: 404,
      };
    }

    if (!dto.entries && !fileBytes && !dto.approve_immediately && dto.admin_notes === undefined) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Minimal ubah angka suara, unggah foto C1, isi catatan, atau pilih verifikasi.',
        status: 400,
      };
    }

    const { submission } = found;
    const [candidates, beforeEntries] = await Promise.all([
      this.repo.listCandidatesByVillageId(submission.village_id),
      this.repo.listVoteEntriesBySubmissionIds([submission.id]),
    ]);

    const activeCandidates = candidates.filter((c) => c.is_active);
    const activeCandidateIds = new Set(activeCandidates.map((c) => c.id));

    if (dto.entries) {
      for (const entry of dto.entries) {
        if (!activeCandidateIds.has(entry.candidate_id)) {
          return {
            ok: false,
            code: 'VALIDATION_ERROR',
            message: 'Terdapat candidate_id yang tidak terdaftar atau tidak aktif pada desa ini.',
            status: 400,
          };
        }
      }
    }

    const beforeVotesMap: Record<string, number> = {};
    for (const entry of beforeEntries) {
      beforeVotesMap[entry.candidate_id] = entry.votes;
    }

    const projectedVotesMap: Record<string, number> = { ...beforeVotesMap };
    if (dto.entries) {
      for (const entry of dto.entries) {
        projectedVotesMap[entry.candidate_id] = entry.votes;
      }
    }

    if (dto.approve_immediately) {
      if (!submission.c1_photo_path && !fileBytes) {
        return {
          ok: false,
          code: 'C1_PHOTO_REQUIRED',
          message: 'Foto bukti Form C1 wajib tersedia sebelum menyetujui TPS.',
          status: 400,
        };
      }

      if (activeCandidates.length === 0) {
        return {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Desa ini belum memiliki calon aktif terdaftar.',
          status: 400,
        };
      }

      const missing = activeCandidates.filter((c) => projectedVotesMap[c.id] === undefined);
      if (missing.length > 0) {
        return {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: `Suara untuk ${missing.length} calon aktif belum lengkap (No. Urut ${missing.map((c) => c.ballot_number).join(', ')}).`,
          status: 400,
        };
      }
    }

    let uploadedPath: string | undefined;
    if (fileBytes) {
      const uploaded = await this.storage.uploadC1Image({
        villageId: submission.village_id,
        tpsNumber: submission.tps_number,
        bytes: fileBytes,
      });
      if (!uploaded.ok) {
        return uploaded;
      }
      uploadedPath = uploaded.path;
    }

    const nowIso = new Date().toISOString();
    const previousPhotoPath = submission.c1_photo_path;

    let updated;
    try {
      if (dto.entries && dto.entries.length > 0) {
        await this.repo.upsertVoteEntries(submission.id, dto.entries);
      }

      updated = await this.repo.updateSubmissionCorrection({
        submissionId: submission.id,
        c1PhotoPath: uploadedPath,
        c1UploadedAt: uploadedPath ? nowIso : undefined,
        adminNotes: dto.admin_notes,
        approveImmediately: dto.approve_immediately,
        adminId: admin.id,
        nowIso,
        preserveSubmittedAt: submission.submitted_at,
      });
    } catch (err) {
      if (uploadedPath) {
        await this.storage.removeC1Image(uploadedPath);
      }
      throw err;
    }

    if (!updated) {
      if (uploadedPath) {
        await this.storage.removeC1Image(uploadedPath);
      }
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Data pengajuan TPS tidak ditemukan saat memperbarui koreksi.',
        status: 404,
      };
    }

    if (uploadedPath && previousPhotoPath && previousPhotoPath !== uploadedPath) {
      await this.storage.removeC1Image(previousPhotoPath);
    }

    const districtVillageIds = await this.resolveDistrictVillageIds(dto.district_id);
    const [latestEntries, nextSubmissionId, meta, globalMeta, c1SignedUrl] = await Promise.all([
      this.repo.listVoteEntriesBySubmissionIds([updated.id]),
      this.repo.findNextPendingSubmissionId(updated.id, districtVillageIds),
      this.repo.countSubmissionsByStatus(districtVillageIds),
      districtVillageIds !== undefined
        ? this.repo.countSubmissionsByStatus()
        : Promise.resolve(null),
      updated.c1_photo_path
        ? this.storage.createSignedC1Url(updated.c1_photo_path)
        : Promise.resolve(null),
    ]);

    const afterVotesMap = new Map(latestEntries.map((e) => [e.candidate_id, e.votes]));
    const mappedEntries = activeCandidates.map((candidate) => ({
      candidate_id: candidate.id,
      ballot_number: candidate.ballot_number,
      full_name: candidate.full_name,
      is_active: candidate.is_active,
      votes: afterVotesMap.get(candidate.id) ?? 0,
      has_saved_entry: afterVotesMap.has(candidate.id),
    }));
    const totalVotes = mappedEntries.reduce((sum, item) => sum + item.votes, 0);

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: dto.approve_immediately ? 'TPS_CORRECTED_AND_VERIFIED' : 'TPS_CORRECTED_BY_ADMIN',
      entityType: 'tps_submissions',
      entityId: updated.id,
      payload: {
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        before_votes: beforeVotesMap,
        after_votes: Object.fromEntries(afterVotesMap),
        c1_replaced: Boolean(uploadedPath),
        admin_notes: updated.admin_notes,
        approved: dto.approve_immediately,
      },
      ipAddress,
    });

    return {
      ok: true,
      data: {
        submission_id: updated.id,
        village_id: updated.village_id,
        tps_number: updated.tps_number,
        status: updated.status,
        is_corrected_by_admin: updated.is_corrected_by_admin,
        has_c1_photo: Boolean(updated.c1_photo_path),
        c1_signed_url: c1SignedUrl,
        verified_at: updated.verified_at,
        admin_notes: updated.admin_notes,
        entries: mappedEntries,
        total_votes: totalVotes,
        next_submission_id: nextSubmissionId,
        meta,
        global_meta: globalMeta ?? meta,
      },
    };
  }

  async getMonitoringVillages(query: MonitoringVillagesQueryDTO) {
    const [districts, villages, submissions] = await Promise.all([
      this.repo.listDistricts(),
      this.repo.listAllVillagesWithDistrict(),
      this.repo.listAllSubmissionSummaries(),
    ]);

    const submissionByKey = new Map<string, MonitoringSubmissionSummary>();
    for (const sub of submissions) {
      submissionByKey.set(`${sub.village_id}:${sub.tps_number}`, sub);
    }

    const searchTerm = query.search?.trim().toLowerCase() ?? '';
    const scopedVillages = villages.filter((village) => {
      if (query.district_id && village.district_id !== query.district_id) {
        return false;
      }
      if (searchTerm) {
        const matchVillage = village.name.toLowerCase().includes(searchTerm);
        const matchDistrict = village.district_name.toLowerCase().includes(searchTerm);
        if (!matchVillage && !matchDistrict) return false;
      }
      return true;
    });

    const counts = {
      all: scopedVillages.length,
      needs_verification: 0,
      has_draft: 0,
      has_empty_tps: 0,
      not_started: 0,
      all_verified: 0,
    };

    const totals = {
      total_tps: 0,
      verified_tps: 0,
      pending_tps: 0,
      draft_tps: 0,
      empty_tps: 0,
    };

    const mappedVillages = scopedVillages.map((village) => {
      const tpsGrid: MonitoringTpsGridCell[] = [];
      let verifiedCount = 0;
      let pendingCount = 0;
      let draftCount = 0;
      let emptyCount = 0;

      for (let tps = 1; tps <= village.tps_count; tps += 1) {
        const sub = submissionByKey.get(`${village.id}:${tps}`);
        const status: TpsStatus = sub ? sub.status : 'BELUM_DIISI';

        if (status === 'TERVERIFIKASI') verifiedCount += 1;
        else if (status === 'MENUNGGU_VERIFIKASI') pendingCount += 1;
        else if (status === 'DRAFT') draftCount += 1;
        else emptyCount += 1;

        tpsGrid.push({
          tps_number: tps,
          status,
          submission_id: sub?.id ?? null,
          has_c1_photo: Boolean(sub?.c1_photo_path),
          submitted_at: sub?.submitted_at ?? null,
          verified_at: sub?.verified_at ?? null,
        });
      }

      const needsVerification = pendingCount > 0;
      const hasDraft = draftCount > 0;
      const notStarted = verifiedCount === 0 && pendingCount === 0 && draftCount === 0;
      const allVerified = village.tps_count > 0 && verifiedCount === village.tps_count;

      if (needsVerification) counts.needs_verification += 1;
      if (hasDraft) counts.has_draft += 1;
      if (emptyCount > 0) counts.has_empty_tps += 1;
      if (notStarted) counts.not_started += 1;
      if (allVerified) counts.all_verified += 1;

      totals.total_tps += village.tps_count;
      totals.verified_tps += verifiedCount;
      totals.pending_tps += pendingCount;
      totals.draft_tps += draftCount;
      totals.empty_tps += emptyCount;

      return {
        village_id: village.id,
        district_id: village.district_id,
        district_name: village.district_name,
        village_name: village.name,
        tps_count: village.tps_count,
        verified_tps_count: verifiedCount,
        pending_tps_count: pendingCount,
        draft_tps_count: draftCount,
        empty_tps_count: emptyCount,
        is_all_verified: allVerified,
        is_not_started: notStarted,
        tps_grid: tpsGrid,
      };
    });

    const filteredByCategory = mappedVillages.filter((v) => {
      if (query.category === 'NEEDS_VERIFICATION') return v.pending_tps_count > 0;
      if (query.category === 'HAS_DRAFT') return v.draft_tps_count > 0;
      if (query.category === 'HAS_EMPTY_TPS') return v.empty_tps_count > 0;
      if (query.category === 'NOT_STARTED') return v.is_not_started;
      if (query.category === 'ALL_VERIFIED') return v.is_all_verified;
      return true;
    });

    filteredByCategory.sort((a, b) => {
      if (query.category === 'HAS_EMPTY_TPS') {
        if (b.empty_tps_count !== a.empty_tps_count) {
          return b.empty_tps_count - a.empty_tps_count;
        }
        return a.village_name.localeCompare(b.village_name, 'id');
      }
      const rank = (v: typeof a) => {
        if (v.pending_tps_count > 0) return 0;
        if (v.draft_tps_count > 0) return 1;
        if (v.is_not_started) return 2;
        if (!v.is_all_verified) return 3;
        return 4;
      };
      const rankDiff = rank(a) - rank(b);
      if (rankDiff !== 0) return rankDiff;
      if (b.pending_tps_count !== a.pending_tps_count) {
        return b.pending_tps_count - a.pending_tps_count;
      }
      return a.village_name.localeCompare(b.village_name, 'id');
    });

    return {
      counts,
      totals,
      districts,
      villages: filteredByCategory,
    };
  }
}
