import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { CreateOperatorSchema } from '@/modules/operators/operators.dto';
import { OperatorsService } from '@/modules/operators/operators.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

import { uuidSchema } from '@/shared/utils/validators';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const villageId = searchParams.get('village_id')?.trim();
    if (villageId && !uuidSchema.safeParse(villageId).success) {
      return jsonError('VALIDATION_ERROR', 'Format village_id tidak valid.', 400);
    }

    const service = new OperatorsService();
    const data = await service.listOperators({ villageId: villageId || undefined });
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
