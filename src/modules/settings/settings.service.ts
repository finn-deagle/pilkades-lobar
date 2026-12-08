import { createHash, randomBytes } from 'node:crypto';
import { getSystemScheduleContext } from '@/lib/auth/guards';
import { recordAuditLog } from '@/modules/audit/audit.service';
import type { CloseElectionDTO, UpdateSettingsDTO } from '@/modules/settings/settings.dto';
import {
  sanitizeSystemSettings,
  SettingsRepository,
  type SystemSettingsPatch,
} from '@/modules/settings/settings.repository';
import type { AdminProfileRow } from '@/shared/types/database';

export class SettingsService {
  constructor(private readonly repo = new SettingsRepository()) {}

  async getAdminSettings() {
    const settings = await this.repo.getOrCreateSingleton();
    const context = await getSystemScheduleContext();
    return {
      settings: sanitizeSystemSettings(settings),
      schedule_status: context.schedule,
    };
  }

  async updateAdminSettings(
    dto: UpdateSettingsDTO,
    admin: AdminProfileRow,
    ipAddress: string | null,
  ) {
    const before = await this.repo.getOrCreateSingleton();
    const patch: SystemSettingsPatch = {
      updated_by: admin.id,
    };

    if (dto.election_date !== undefined) {
      patch.election_date = dto.election_date;
    }
    if (dto.election_start_time !== undefined) {
      patch.election_start_time = dto.election_start_time;
    }
    if (dto.operator_auth_mode !== undefined) {
      patch.operator_auth_mode = dto.operator_auth_mode;
    }
    if (dto.is_public_recap_enabled !== undefined) {
      patch.is_public_recap_enabled = dto.is_public_recap_enabled;
    }
    if (dto.is_manually_closed !== undefined) {
      patch.is_manually_closed = dto.is_manually_closed;
      if (dto.is_manually_closed) {
        patch.closed_at = new Date().toISOString();
        patch.closed_by = admin.id;
      } else {
        patch.closed_at = null;
        patch.closed_by = null;
      }
    }

    const updated = await this.repo.updateSingleton(patch);
    const context = await getSystemScheduleContext();

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'SETTINGS_UPDATED',
      entityType: 'system_settings',
      entityId: updated.id,
      payload: {
        before: {
          election_date: before.election_date,
          election_start_time: before.election_start_time,
          operator_auth_mode: before.operator_auth_mode,
          is_manually_closed: before.is_manually_closed,
          is_public_recap_enabled: before.is_public_recap_enabled,
        },
        after: {
          election_date: updated.election_date,
          election_start_time: updated.election_start_time,
          operator_auth_mode: updated.operator_auth_mode,
          is_manually_closed: updated.is_manually_closed,
          is_public_recap_enabled: updated.is_public_recap_enabled,
        },
      },
      ipAddress,
    });

    return {
      settings: sanitizeSystemSettings(updated),
      schedule_status: context.schedule,
    };
  }

  async rotateLeaderLink(admin: AdminProfileRow, ipAddress: string | null) {
    const existing = await this.repo.getOrCreateSingleton();
    const rawToken = randomBytes(24).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    const updated = await this.repo.updateSingleton({
      leader_magic_token_hash: tokenHash,
      leader_token_version: existing.leader_token_version + 1,
      updated_by: admin.id,
    });
    const context = await getSystemScheduleContext();

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'LEADER_LINK_ROTATED',
      entityType: 'system_settings',
      entityId: updated.id,
      payload: {
        new_leader_token_version: updated.leader_token_version,
      },
      ipAddress,
    });

    return {
      settings: sanitizeSystemSettings(updated),
      schedule_status: context.schedule,
      one_time_leader_token: rawToken,
    };
  }

  async closeElectionManually(
    dto: CloseElectionDTO,
    admin: AdminProfileRow,
    ipAddress: string | null,
  ) {
    const updated = await this.repo.updateSingleton({
      is_manually_closed: true,
      closed_at: new Date().toISOString(),
      closed_by: admin.id,
      updated_by: admin.id,
    });
    const context = await getSystemScheduleContext();

    await recordAuditLog({
      actorType: 'ADMIN',
      actorId: admin.id,
      actorName: admin.full_name,
      action: 'ELECTION_MANUALLY_CLOSED',
      entityType: 'system_settings',
      entityId: updated.id,
      payload: {
        reason: dto.reason ?? 'Penutupan manual masa pelaksanaan oleh Admin',
        closed_at: updated.closed_at,
      },
      ipAddress,
    });

    return {
      settings: sanitizeSystemSettings(updated),
      schedule_status: context.schedule,
    };
  }
}
