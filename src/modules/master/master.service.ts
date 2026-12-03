import { recordAuditLog } from '@/modules/audit/audit.service';
import type {
  CreateCandidateDTO,
  CreateVillageDTO,
  UpdateCandidateDTO,
  UpdateVillageDTO,
} from '@/modules/master/master.dto';
import { MasterRepository } from '@/modules/master/master.repository';
import type { AdminProfileRow } from '@/shared/types/database';

function isPgUniqueViolation(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code?: string }).code === '23505';
}

function isPgForeignKeyViolation(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code?: string }).code === '23503';
}

export class MasterService {
  constructor(private readonly repo = new MasterRepository()) {}

  async getVillagesAndDistricts(filters?: { districtId?: string; search?: string }) {
    const [districts, villages] = await Promise.all([
      this.repo.listDistricts(),
      this.repo.listVillages(filters),
    ]);
    return { districts, villages };
  }

  async createVillage(dto: CreateVillageDTO, admin: AdminProfileRow, ip: string | null) {
    try {
      const created = await this.repo.createVillage(dto);
      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'MASTER_VILLAGE_CREATED',
        entityType: 'villages',
        entityId: created.id,
        payload: { name: created.name, tps_count: created.tps_count },
        ipAddress: ip,
      });
      return { ok: true as const, data: created };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return { ok: false as const, code: 'DUPLICATE_RESOURCE' as const, message: 'Nama desa sudah ada di kecamatan ini.', status: 409 };
      }
      throw err;
    }
  }

  async updateVillage(
    id: string,
    dto: UpdateVillageDTO,
    admin: AdminProfileRow,
    ip: string | null,
  ) {
    try {
      const updated = await this.repo.updateVillage(id, dto);
      if (!updated) {
        return { ok: false as const, code: 'NOT_FOUND' as const, message: 'Desa tidak ditemukan.', status: 404 };
      }
      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'MASTER_VILLAGE_UPDATED',
        entityType: 'villages',
        entityId: updated.id,
        payload: { name: updated.name, tps_count: updated.tps_count },
        ipAddress: ip,
      });
      return { ok: true as const, data: updated };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return { ok: false as const, code: 'DUPLICATE_RESOURCE' as const, message: 'Nama desa sudah digunakan di kecamatan ini.', status: 409 };
      }
      throw err;
    }
  }

  async deleteVillage(id: string, admin: AdminProfileRow, ip: string | null) {
    try {
      const deleted = await this.repo.deleteVillage(id);
      if (!deleted) {
        return { ok: false as const, code: 'NOT_FOUND' as const, message: 'Desa tidak ditemukan.', status: 404 };
      }
      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'MASTER_VILLAGE_DELETED',
        entityType: 'villages',
        entityId: id,
        ipAddress: ip,
      });
      return { ok: true as const, data: null };
    } catch (err) {
      if (isPgForeignKeyViolation(err)) {
        return {
          ok: false as const,
          code: 'CONFLICT' as const,
          message: 'Desa tidak dapat dihapus karena sudah memiliki calon atau data TPS.',
          status: 409,
        };
      }
      throw err;
    }
  }

  async listCandidates(villageId: string) {
    return this.repo.listCandidates(villageId);
  }

  async createCandidate(dto: CreateCandidateDTO, admin: AdminProfileRow, ip: string | null) {
    try {
      const created = await this.repo.createCandidate({
        village_id: dto.village_id,
        ballot_number: dto.ballot_number,
        full_name: dto.full_name,
        is_active: dto.is_active ?? true,
      });
      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'MASTER_CANDIDATE_CREATED',
        entityType: 'candidates',
        entityId: created.id,
        payload: {
          village_id: created.village_id,
          ballot_number: created.ballot_number,
          full_name: created.full_name,
        },
        ipAddress: ip,
      });
      return { ok: true as const, data: created };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return {
          ok: false as const,
          code: 'DUPLICATE_RESOURCE' as const,
          message: `Nomor urut ${dto.ballot_number} sudah digunakan di desa ini.`,
          status: 409,
        };
      }
      throw err;
    }
  }

  async updateCandidate(
    id: string,
    dto: UpdateCandidateDTO,
    admin: AdminProfileRow,
    ip: string | null,
  ) {
    try {
      const updated = await this.repo.updateCandidate(id, dto);
      if (!updated) {
        return { ok: false as const, code: 'NOT_FOUND' as const, message: 'Calon tidak ditemukan.', status: 404 };
      }
      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'MASTER_CANDIDATE_UPDATED',
        entityType: 'candidates',
        entityId: updated.id,
        payload: {
          ballot_number: updated.ballot_number,
          full_name: updated.full_name,
          is_active: updated.is_active,
        },
        ipAddress: ip,
      });
      return { ok: true as const, data: updated };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return {
          ok: false as const,
          code: 'DUPLICATE_RESOURCE' as const,
          message: 'Nomor urut tersebut sudah digunakan di desa ini.',
          status: 409,
        };
      }
      throw err;
    }
  }

  async deleteCandidate(id: string, admin: AdminProfileRow, ip: string | null) {
    try {
      const deleted = await this.repo.deleteCandidate(id);
      if (!deleted) {
        return { ok: false as const, code: 'NOT_FOUND' as const, message: 'Calon tidak ditemukan.', status: 404 };
      }
      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'MASTER_CANDIDATE_DELETED',
        entityType: 'candidates',
        entityId: id,
        ipAddress: ip,
      });
      return { ok: true as const, data: null };
    } catch (err) {
      if (isPgForeignKeyViolation(err)) {
        return {
          ok: false as const,
          code: 'CONFLICT' as const,
          message: 'Calon tidak dapat dihapus karena sudah memiliki data perolehan suara.',
          status: 409,
        };
      }
      throw err;
    }
  }
}
