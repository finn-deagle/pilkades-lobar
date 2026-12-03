import { requireOperatorSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { SubmitTpsSchema } from '@/modules/tally/tally.dto';
import { TallyService } from '@/modules/tally/tally.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const auth = await requireOperatorSession({ requireOpenSchedule: true });
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = SubmitTpsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input submit final TPS tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new TallyService();
    const result = await service.submitFinal(
      parsed.data,
      auth.operator,
      extractClientIp(request),
    );

    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(
      result.data,
      'Data TPS berhasil disubmit final dan masuk antrean verifikasi Admin.',
    );
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal melakukan submit final data TPS.', 500);
  }
}
