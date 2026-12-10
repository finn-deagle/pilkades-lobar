import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { recordAuditLog } from '@/modules/audit/audit.service';
import {
  buildTpsOperatorCredentials,
  type GeneratedTpsCredential,
} from '@/modules/operators/operator-generator';
import type {
  CreateOperatorDTO,
  RotateCredentialsDTO,
  UpdateOperatorDTO,
} from '@/modules/operators/operators.dto';
import { OperatorsRepository } from '@/modules/operators/operators.repository';
import type { AdminProfileRow, OperatorRow } from '@/shared/types/database';

const BCRYPT_COST = 12;

function isPgUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === '23505'
  );
}

function generateMagicTokenPair(): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(24).toString('hex');
  const tokenHash = createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
}

export class OperatorsService {
  constructor(private readonly repo = new OperatorsRepository()) {}

  async listOperators(filters?: { villageId?: string }) {
    return this.repo.listAll(filters);
  }

  async createOperator(dto: CreateOperatorDTO, admin: AdminProfileRow, ip: string | null) {
    const assignedVillageIds = Array.from(new Set(dto.assigned_village_ids ?? []));
    const isMultiVillage = assignedVillageIds.length > 0;

    if (isMultiVillage) {
      const existingVillages = await this.repo.findVillagesByIds(assignedVillageIds);
      if (existingVillages.length !== assignedVillageIds.length) {
        return {
          ok: false as const,
          code: 'NOT_FOUND' as const,
          message: 'Sebagian desa yang dipilih untuk Operator OPD tidak ditemukan.',
          status: 404,
        };
      }
    } else if (dto.village_id && dto.tps_number) {
      const village = await this.repo.findVillageInfo(dto.village_id);
      if (!village) {
        return {
          ok: false as const,
          code: 'NOT_FOUND' as const,
          message: 'Desa yang dipilih tidak ditemukan.',
          status: 404,
        };
      }
      if (dto.tps_number > village.tps_count) {
        return {
          ok: false as const,
          code: 'VALIDATION_ERROR' as const,
          message: `Desa ${village.name} hanya memiliki ${village.tps_count} TPS resmi.`,
          status: 400,
        };
      }
    }

    try {
      const normalizedUsername = dto.username ? dto.username.toLowerCase() : null;
      const normalizedCode = dto.operator_code ? dto.operator_code.toUpperCase() : null;

      const passwordHash = dto.password ? await bcrypt.hash(dto.password, BCRYPT_COST) : null;
      const pinHash = dto.pin ? await bcrypt.hash(dto.pin, BCRYPT_COST) : null;

      let rawMagicToken: string | null = null;
      let magicTokenHash: string | null = null;
      if (dto.generate_magic_link !== false) {
        const pair = generateMagicTokenPair();
        rawMagicToken = pair.rawToken;
        magicTokenHash = pair.tokenHash;
      }

      const created = await this.repo.create({
        full_name: dto.full_name,
        village_id: isMultiVillage ? null : (dto.village_id ?? null),
        assigned_village_ids: isMultiVillage ? assignedVillageIds : [],
        tps_number: isMultiVillage ? null : dto.village_id ? (dto.tps_number ?? null) : null,
        username: normalizedUsername,
        password_hash: passwordHash,
        operator_code: normalizedCode,
        pin_hash: pinHash,
        magic_token_hash: magicTokenHash,
        is_active: dto.is_active ?? true,
      });

      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'OPERATOR_CREATED',
        entityType: 'operators',
        entityId: created.id,
        payload: {
          full_name: created.full_name,
          village_id: created.village_id,
          tps_number: created.tps_number,
          has_password: created.has_password,
          has_pin: created.has_pin,
          has_magic_link: created.has_magic_link,
        },
        ipAddress: ip,
      });

      return {
        ok: true as const,
        data: {
          operator: created,
          one_time_credentials: {
            magic_token: rawMagicToken,
          },
        },
      };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return {
          ok: false as const,
          code: 'DUPLICATE_RESOURCE' as const,
          message: 'Username, Kode Operator, atau TPS pada desa ini sudah terdaftar.',
          status: 409,
        };
      }
      throw err;
    }
  }

  async generateForVillage(villageId: string, admin: AdminProfileRow, ip: string | null) {
    const village = await this.repo.findVillageInfo(villageId);
    if (!village) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Desa tidak ditemukan.',
        status: 404,
      };
    }

    const [assignedTps, existingSets] = await Promise.all([
      this.repo.listAssignedTpsNumbers(villageId),
      this.repo.listExistingCodesAndUsernames(),
    ]);
    const assignedSet = new Set(assignedTps);

    const rowsToInsert = [];
    const credentials: GeneratedTpsCredential[] = [];
    let skippedCount = 0;

    for (let tps = 1; tps <= village.tps_count; tps += 1) {
      if (assignedSet.has(tps)) {
        skippedCount += 1;
        continue;
      }
      const prepared = await buildTpsOperatorCredentials({
        districtName: village.district_name,
        villageId: village.id,
        villageName: village.name,
        tpsNumber: tps,
        existingCodes: existingSets.codes,
        existingUsernames: existingSets.usernames,
        bcryptCost: 10,
      });
      rowsToInsert.push(prepared.row);
      credentials.push(prepared.credential);
    }

    await this.repo.createMany(rowsToInsert);

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'OPERATORS_BULK_GENERATED',
      entityType: 'villages',
      entityId: village.id,
      payload: {
        village_name: village.name,
        tps_count: village.tps_count,
        created_count: credentials.length,
        skipped_count: skippedCount,
      },
      ipAddress: ip,
    });

    return {
      ok: true as const,
      data: {
        village_id: village.id,
        village_name: village.name,
        tps_count: village.tps_count,
        created_count: credentials.length,
        skipped_count: skippedCount,
        credentials,
      },
    };
  }

  async updateOperator(
    id: string,
    dto: UpdateOperatorDTO,
    admin: AdminProfileRow,
    ip: string | null,
  ) {
    const existing = await this.repo.findRowById(id);
    if (!existing) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Operator tidak ditemukan.',
        status: 404,
      };
    }

    const nextAssignedIds =
      dto.assigned_village_ids !== undefined
        ? Array.from(new Set(dto.assigned_village_ids))
        : (existing.assigned_village_ids ?? []);
    const isMultiVillage = nextAssignedIds.length > 0;

    if (dto.assigned_village_ids !== undefined && isMultiVillage) {
      const existingVillages = await this.repo.findVillagesByIds(nextAssignedIds);
      if (existingVillages.length !== nextAssignedIds.length) {
        return {
          ok: false as const,
          code: 'NOT_FOUND' as const,
          message: 'Sebagian desa yang dipilih untuk Operator OPD tidak ditemukan.',
          status: 404,
        };
      }
    }

    const nextVillageId = isMultiVillage
      ? null
      : dto.village_id !== undefined
        ? dto.village_id
        : existing.village_id;
    const nextTpsNumber = isMultiVillage
      ? null
      : dto.tps_number !== undefined
        ? dto.tps_number
        : dto.village_id === null
          ? null
          : existing.tps_number;

    if (!isMultiVillage && nextTpsNumber !== null && !nextVillageId) {
      return {
        ok: false as const,
        code: 'VALIDATION_ERROR' as const,
        message: 'Desa wajib dipilih apabila operator ditugaskan ke Nomor TPS.',
        status: 400,
      };
    }

    if (!isMultiVillage && nextVillageId && nextTpsNumber !== null) {
      const village = await this.repo.findVillageInfo(nextVillageId);
      if (!village) {
        return {
          ok: false as const,
          code: 'NOT_FOUND' as const,
          message: 'Desa tidak ditemukan.',
          status: 404,
        };
      }
      if (nextTpsNumber > village.tps_count) {
        return {
          ok: false as const,
          code: 'VALIDATION_ERROR' as const,
          message: `Desa ${village.name} hanya memiliki ${village.tps_count} TPS resmi.`,
          status: 400,
        };
      }
    }

    const patch: Partial<
      Pick<
        OperatorRow,
        | 'full_name'
        | 'village_id'
        | 'assigned_village_ids'
        | 'tps_number'
        | 'username'
        | 'operator_code'
        | 'token_version'
        | 'active_session_id'
        | 'active_session_expires_at'
        | 'spam_locked_at'
        | 'spam_lock_reason'
        | 'failed_attempts'
        | 'locked_until'
        | 'is_active'
      >
    > = {};

    if (dto.full_name !== undefined) patch.full_name = dto.full_name;
    if (dto.assigned_village_ids !== undefined) {
      patch.assigned_village_ids = nextAssignedIds;
      if (isMultiVillage) {
        patch.village_id = null;
        patch.tps_number = null;
      }
    }
    if (!isMultiVillage && dto.village_id !== undefined) {
      patch.village_id = dto.village_id;
      if (dto.assigned_village_ids === undefined) {
        patch.assigned_village_ids = [];
      }
    }
    if (isMultiVillage || dto.tps_number !== undefined || dto.village_id === null) {
      patch.tps_number = nextTpsNumber;
    }
    if (dto.username !== undefined) patch.username = dto.username ? dto.username.toLowerCase() : null;
    if (dto.operator_code !== undefined) {
      patch.operator_code = dto.operator_code ? dto.operator_code.toUpperCase() : null;
    }
    if (dto.is_active !== undefined) {
      patch.is_active = dto.is_active;
      if (dto.is_active === false) {
        patch.token_version = existing.token_version + 1;
        patch.active_session_id = null;
        patch.active_session_expires_at = null;
      } else {
        patch.spam_locked_at = null;
        patch.spam_lock_reason = null;
        patch.failed_attempts = 0;
        patch.locked_until = null;
      }
    }
    if (dto.unlock_account === true) {
      patch.failed_attempts = 0;
      patch.locked_until = null;
      patch.spam_locked_at = null;
      patch.spam_lock_reason = null;
    }

    try {
      const updated = await this.repo.update(id, patch);
      if (!updated) {
        return {
          ok: false as const,
          code: 'NOT_FOUND' as const,
          message: 'Operator tidak ditemukan.',
          status: 404,
        };
      }

      await recordAuditLog({
        actorType: 'ADMIN',
        actorId: admin.id,
        actorName: admin.full_name,
        action: 'OPERATOR_UPDATED',
        entityType: 'operators',
        entityId: updated.id,
        payload: {
          is_active: updated.is_active,
          unlocked: dto.unlock_account === true,
          village_id: updated.village_id,
          tps_number: updated.tps_number,
        },
        ipAddress: ip,
      });

      return { ok: true as const, data: updated };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return {
          ok: false as const,
          code: 'DUPLICATE_RESOURCE' as const,
          message: 'Username, Kode Operator, atau TPS pada desa ini sudah terdaftar.',
          status: 409,
        };
      }
      throw err;
    }
  }

  async rotateCredentials(
    id: string,
    dto: RotateCredentialsDTO,
    admin: AdminProfileRow,
    ip: string | null,
  ) {
    const existing = await this.repo.findRowById(id);
    if (!existing) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Operator tidak ditemukan.',
        status: 404,
      };
    }

    const patch: Partial<
      Pick<
        OperatorRow,
        | 'password_hash'
        | 'pin_hash'
        | 'magic_token_hash'
        | 'token_version'
        | 'active_session_id'
        | 'active_session_expires_at'
        | 'duplicate_login_attempts'
        | 'last_duplicate_login_at'
        | 'last_duplicate_login_ip'
        | 'spam_locked_at'
        | 'spam_lock_reason'
        | 'failed_attempts'
        | 'locked_until'
      >
    > = {
      token_version: existing.token_version + 1,
      active_session_id: null,
      active_session_expires_at: null,
      duplicate_login_attempts: 0,
      last_duplicate_login_at: null,
      last_duplicate_login_ip: null,
      spam_locked_at: null,
      spam_lock_reason: null,
      failed_attempts: 0,
      locked_until: null,
    };

    if (dto.new_password !== undefined) {
      patch.password_hash = await bcrypt.hash(dto.new_password, BCRYPT_COST);
    }
    if (dto.new_pin !== undefined) {
      patch.pin_hash = await bcrypt.hash(dto.new_pin, BCRYPT_COST);
    }

    let rawMagicToken: string | null = null;
    if (dto.rotate_magic_link === true) {
      const pair = generateMagicTokenPair();
      rawMagicToken = pair.rawToken;
      patch.magic_token_hash = pair.tokenHash;
    }

    const updated = await this.repo.update(id, patch);
    if (!updated) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Operator tidak ditemukan.',
        status: 404,
      };
    }

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'OPERATOR_CREDENTIALS_ROTATED',
      entityType: 'operators',
      entityId: updated.id,
      payload: {
        rotated_password: dto.new_password !== undefined,
        rotated_pin: dto.new_pin !== undefined,
        rotated_magic_link: dto.rotate_magic_link === true,
        new_token_version: updated.token_version,
      },
      ipAddress: ip,
    });

    return {
      ok: true as const,
      data: {
        operator: updated,
        one_time_credentials: {
          magic_token: rawMagicToken,
        },
      },
    };
  }

  async revokeSession(id: string, admin: AdminProfileRow, ip: string | null) {
    const existing = await this.repo.findRowById(id);
    if (!existing) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Operator tidak ditemukan.',
        status: 404,
      };
    }

    const updated = await this.repo.update(id, {
      token_version: existing.token_version + 1,
      active_session_id: null,
      active_session_expires_at: null,
      duplicate_login_attempts: 0,
      last_duplicate_login_at: null,
      last_duplicate_login_ip: null,
    });

    if (!updated) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Operator tidak ditemukan.',
        status: 404,
      };
    }

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'OPERATOR_SESSION_REVOKED',
      entityType: 'operators',
      entityId: updated.id,
      payload: {
        new_token_version: updated.token_version,
        cleared_duplicate_alerts: existing.duplicate_login_attempts ?? 0,
      },
      ipAddress: ip,
    });

    return { ok: true as const, data: updated };
  }

  async deleteOperator(id: string, admin: AdminProfileRow, ip: string | null) {
    const deleted = await this.repo.delete(id);
    if (!deleted) {
      return {
        ok: false as const,
        code: 'NOT_FOUND' as const,
        message: 'Operator tidak ditemukan.',
        status: 404,
      };
    }

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'OPERATOR_DELETED',
      entityType: 'operators',
      entityId: id,
      ipAddress: ip,
    });

    return { ok: true as const, data: null };
  }
}
