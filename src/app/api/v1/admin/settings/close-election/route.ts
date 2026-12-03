import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { CloseElectionSchema } from '@/modules/settings/settings.dto';
import { SettingsService } from '@/modules/settings/settings.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = CloseElectionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Konfirmasi penutupan tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new SettingsService();
    const data = await service.closeElectionManually(
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    return jsonSuccess(data, 'Pelaksanaan Pilkades telah ditutup dan seluruh input dikunci.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menutup pelaksanaan Pilkades.', 500);
  }
}
