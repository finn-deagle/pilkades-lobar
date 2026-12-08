import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { SettingsService } from '@/modules/settings/settings.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const service = new SettingsService();
    const data = await service.rotateLeaderLink(auth.admin, extractClientIp(request));
    return jsonSuccess(data, 'Link khusus Pimpinan berhasil diterbitkan.');
  } catch (err) {
    return jsonError(
      'INTERNAL_ERROR',
      err instanceof Error ? err.message : 'Gagal menerbitkan link khusus Pimpinan.',
      500,
    );
  }
}
