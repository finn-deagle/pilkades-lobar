import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { GenerateVillageOperatorsSchema } from '@/modules/operators/operators.dto';
import { OperatorsService } from '@/modules/operators/operators.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = GenerateVillageOperatorsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'ID desa tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new OperatorsService();
    const result = await service.generateForVillage(
      parsed.data.village_id,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(
      result.data,
      `Berhasil membuat ${result.data.created_count} akun operator TPS untuk Desa ${result.data.village_name}.`,
    );
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal men-generate akun operator TPS.', 500);
  }
}
