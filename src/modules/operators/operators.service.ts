import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { recordAuditLog } from '@/modules/audit/audit.service';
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

  async listOperators() {
    return this.repo.listAll();
  }

  async createOperator(dto: CreateOperatorDTO, admin: AdminProfileRow, ip: string | null) {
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
        village_id: dto.village_id ?? null,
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
          message: 'Username atau Kode Operator sudah digunakan oleh operator lain.',
          status: 409,
        };
      }
      throw err;
    }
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

    const patch: Partial<
      Pick<
        OperatorRow,
        | 'full_name'
        | 'village_id'
        | 'username'
        | 'operator_code'
        | 'token_version'
        | 'failed_attempts'
        | 'locked_until'
        | 'is_active'
      >
    > = {};

    if (dto.full_name !== undefined) patch.full_name = dto.full_name;
    if (dto.village_id !== undefined) patch.village_id = dto.village_id;
    if (dto.username !== undefined) patch.username = dto.username ? dto.username.toLowerCase() : null;
    if (dto.operator_code !== undefined) {
      patch.operator_code = dto.operator_code ? dto.operator_code.toUpperCase() : null;
    }
    if (dto.is_active !== undefined) {
      patch.is_active = dto.is_active;
      if (dto.is_active === false) {
        patch.token_version = existing.token_version + 1;
      }
    }
    if (dto.unlock_account === true) {
      patch.failed_attempts = 0;
      patch.locked_until = null;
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
        },
        ipAddress: ip,
      });

      return { ok: true as const, data: updated };
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        return {
          ok: false as const,
          code: 'DUPLICATE_RESOURCE' as const,
          message: 'Username atau Kode Operator sudah digunakan oleh operator lain.',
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
        | 'failed_attempts'
        | 'locked_until'
      >
    > = {
      token_version: existing.token_version + 1,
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
