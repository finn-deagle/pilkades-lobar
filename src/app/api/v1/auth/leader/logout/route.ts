import { clearLeaderSessionCookie } from '@/lib/auth/leader-session';
import { jsonSuccess } from '@/shared/utils/response';

export async function POST() {
  const response = jsonSuccess(null, 'Logout portal Pimpinan berhasil.');
  clearLeaderSessionCookie(response);
  return response;
}
