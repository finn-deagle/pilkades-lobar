import { requireLeaderSession } from '@/lib/auth/guards';
import { RecapService } from '@/modules/recap/recap.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function GET(
  _request: Request,
  context: { params: Promise<{ villageId: string }> },
) {
  try {
    const auth = await requireLeaderSession();
    if (!auth.ok) return auth.response;

    const { villageId } = await context.params;
    if (!uuidSchema.safeParse(villageId).success) {
      return jsonError('VALIDATION_ERROR', 'Format ID desa tidak valid.', 400);
    }

    const recap = new RecapService();
    const result = await recap.getVillageRecap(villageId);
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    const response = jsonSuccess(result.data, 'Rincian suara desa berhasil diambil.');
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat rincian desa.', 500);
  }
}
