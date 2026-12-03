import { setOperatorSessionCookie } from '@/lib/auth/operator-session';
import { extractClientIp } from '@/modules/audit/audit.service';
import { OperatorLoginSchema } from '@/modules/auth/auth.dto';
import { loginOperator } from '@/modules/auth/auth.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = OperatorLoginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input login Operator tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const result = await loginOperator(parsed.data, extractClientIp(request));
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    const { token, ...publicPayload } = result.data;
    const response = jsonSuccess(publicPayload, 'Login Operator berhasil.');
    setOperatorSessionCookie(response, token);
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Terjadi kesalahan saat proses login Operator.', 500);
  }
}
