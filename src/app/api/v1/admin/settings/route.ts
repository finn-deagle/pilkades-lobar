import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { UpdateSettingsSchema } from '@/modules/settings/settings.dto';
import { SettingsService } from '@/modules/settings/settings.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const service = new SettingsService();
    const data = await service.getAdminSettings();
    return jsonSuccess(data, 'Pengaturan sistem berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat pengaturan sistem.', 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = UpdateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input pengaturan tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new SettingsService();
    const data = await service.updateAdminSettings(
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    return jsonSuccess(data, 'Pengaturan sistem berhasil diperbarui.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memperbarui pengaturan sistem.', 500);
  }
}
