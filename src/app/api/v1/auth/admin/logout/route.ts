import { extractClientIp } from '@/modules/audit/audit.service';
import { logoutAdmin } from '@/modules/auth/auth.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    await logoutAdmin(extractClientIp(request));
    return jsonSuccess(null, 'Logout Admin berhasil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memproses logout Admin.', 500);
  }
}
