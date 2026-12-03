import { extractClientIp } from '@/modules/audit/audit.service';
import { AdminLoginSchema } from '@/modules/auth/auth.dto';
import { loginAdmin } from '@/modules/auth/auth.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = AdminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input login Admin tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const result = await loginAdmin(parsed.data, extractClientIp(request));
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(result.data, 'Login Admin berhasil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Terjadi kesalahan saat proses login Admin.', 500);
  }
}
