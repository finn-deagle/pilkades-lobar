import { getSessionSnapshot } from '@/modules/auth/auth.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET() {
  try {
    const snapshot = await getSessionSnapshot();
    return jsonSuccess(snapshot, 'Status sesi berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memeriksa status sesi sistem.', 500);
  }
}
