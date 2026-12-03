import { requireOperatorSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { UpsertDraftSchema } from '@/modules/tally/tally.dto';
import { TallyService } from '@/modules/tally/tally.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function PUT(request: Request) {
  try {
    const auth = await requireOperatorSession({ requireOpenSchedule: true });
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = UpsertDraftSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input draft suara TPS tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new TallyService();
    const result = await service.upsertDraft(
      parsed.data,
      auth.operator,
      extractClientIp(request),
    );

    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(result.data, 'Draft suara TPS berhasil disimpan.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menyimpan draft suara TPS.', 500);
  }
}
