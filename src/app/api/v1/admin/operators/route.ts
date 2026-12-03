import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { CreateOperatorSchema } from '@/modules/operators/operators.dto';
import { OperatorsService } from '@/modules/operators/operators.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const service = new OperatorsService();
    const data = await service.listOperators();
    return jsonSuccess(data, 'Daftar operator berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat daftar operator.', 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = CreateOperatorSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input operator tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new OperatorsService();
    const result = await service.createOperator(
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(result.data, 'Operator berhasil dibuat.', 201);
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menambahkan operator.', 500);
  }
}
