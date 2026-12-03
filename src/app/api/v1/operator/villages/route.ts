import { requireOperatorSession } from '@/lib/auth/guards';
import { TallyService } from '@/modules/tally/tally.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET() {
  try {
    const auth = await requireOperatorSession();
    if (!auth.ok) return auth.response;

    const service = new TallyService();
    const data = await service.getOperatorVillages(auth.operator, auth.schedule);
    return jsonSuccess(data, 'Daftar desa dan status TPS berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat daftar desa dan TPS operator.', 500);
  }
}
