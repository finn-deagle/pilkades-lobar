import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { OperatorsService } from '@/modules/operators/operators.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError('VALIDATION_ERROR', 'ID operator tidak valid.', 400);
    }

    const service = new OperatorsService();
    const result = await service.revokeSession(id, auth.admin, extractClientIp(request));
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(
      result.data,
      'Sesi aktif operator berhasil dicabut tanpa mengubah tautan atau kredensial.',
    );
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal mencabut sesi operator.', 500);
  }
}
