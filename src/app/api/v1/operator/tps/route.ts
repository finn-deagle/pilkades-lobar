import { requireOperatorSession } from '@/lib/auth/guards';
import { GetTpsQuerySchema } from '@/modules/tally/tally.dto';
import { TallyService } from '@/modules/tally/tally.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET(request: Request) {
  try {
    const auth = await requireOperatorSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const parsed = GetTpsQuerySchema.safeParse({
      village_id: searchParams.get('village_id') ?? '',
      tps_number: searchParams.get('tps_number') ?? '',
    });

    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Parameter query TPS tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new TallyService();
    const result = await service.getTpsDetail(
      auth.operator,
      auth.schedule,
      parsed.data.village_id,
      parsed.data.tps_number,
    );

    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(result.data, 'Detail data TPS berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat detail data TPS.', 500);
  }
}
