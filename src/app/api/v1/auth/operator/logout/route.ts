import { requireOperatorSession } from '@/lib/auth/guards';
import { clearOperatorSessionCookie } from '@/lib/auth/operator-session';
import { extractClientIp } from '@/modules/audit/audit.service';
import { logoutOperator } from '@/modules/auth/auth.service';
import { jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  const opCheck = await requireOperatorSession();
  if (opCheck.ok) {
    await logoutOperator(opCheck.operator.id, opCheck.operator.full_name, extractClientIp(request));
  }

  const response = jsonSuccess(null, 'Logout Operator berhasil.');
  clearOperatorSessionCookie(response);
  return response;
}
