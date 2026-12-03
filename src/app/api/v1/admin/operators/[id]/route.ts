import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { UpdateOperatorSchema } from '@/modules/operators/operators.dto';
import { OperatorsService } from '@/modules/operators/operators.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function PATCH(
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

    const body: unknown = await request.json().catch(() => null);
    const parsed = UpdateOperatorSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input pembaruan operator tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new OperatorsService();
    const result = await service.updateOperator(
      id,
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(result.data, 'Data operator berhasil diperbarui.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memperbarui data operator.', 500);
  }
}

export async function DELETE(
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
    const result = await service.deleteOperator(id, auth.admin, extractClientIp(request));
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(null, 'Operator berhasil dihapus.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menghapus operator.', 500);
  }
}
