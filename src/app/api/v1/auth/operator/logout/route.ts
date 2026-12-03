import { requireOperatorSession } from '@/lib/auth/guards';
import { clearOperatorSessionCookie } from '@/lib/auth/operator-session';
import { extractClientIp, recordAuditLog } from '@/modules/audit/audit.service';
import { jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  const opCheck = await requireOperatorSession();
  if (opCheck.ok) {
    await recordAuditLog({
      actorType: 'OPERATOR',
      actorId: opCheck.operator.id,
      actorName: opCheck.operator.full_name,
      action: 'OPERATOR_LOGOUT',
      entityType: 'operators',
      entityId: opCheck.operator.id,
      ipAddress: extractClientIp(request),
    });
  }

  const response = jsonSuccess(null, 'Logout Operator berhasil.');
  clearOperatorSessionCookie(response);
  return response;
}
