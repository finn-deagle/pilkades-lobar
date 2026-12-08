import { getSystemScheduleContext } from '@/lib/auth/guards';
import { RecapService } from '@/modules/recap/recap.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

const PUBLIC_CACHE_HEADER = 'public, max-age=0, s-maxage=30, stale-while-revalidate=60';

export async function GET(
  _request: Request,
  context: { params: Promise<{ villageId: string }> },
) {
  try {
    const ctx = await getSystemScheduleContext();
    if (!ctx.is_public_recap_enabled) {
      const closed = jsonError(
        'FORBIDDEN',
        'Rekapitulasi publik sedang ditutup sementara oleh Admin selama proses pemilihan berlangsung.',
        403,
      );
      closed.headers.set('Cache-Control', 'public, max-age=0, s-maxage=15');
      return closed;
    }

    const { villageId } = await context.params;
    if (!uuidSchema.safeParse(villageId).success) {
      return jsonError('VALIDATION_ERROR', 'Format ID desa tidak valid.', 400);
    }

    const service = new RecapService();
    const result = await service.getVillageRecap(villageId);
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    const response = jsonSuccess(result.data, 'Rincian rekapitulasi suara desa berhasil diambil.');
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADER);
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat rincian rekapitulasi suara desa.', 500);
  }
}
