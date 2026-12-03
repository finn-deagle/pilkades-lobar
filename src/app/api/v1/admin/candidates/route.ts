import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { CreateCandidateSchema } from '@/modules/master/master.dto';
import { MasterService } from '@/modules/master/master.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const villageId = searchParams.get('village_id')?.trim();
    if (!villageId || !uuidSchema.safeParse(villageId).success) {
      return jsonError('VALIDATION_ERROR', 'Parameter village_id wajib berupa UUID valid.', 400);
    }

    const service = new MasterService();
    const candidates = await service.listCandidates(villageId);
    return jsonSuccess(candidates, 'Daftar calon berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat daftar calon.', 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = CreateCandidateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input calon tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new MasterService();
    const result = await service.createCandidate(
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(result.data, 'Calon berhasil ditambahkan.', 201);
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menambahkan calon.', 500);
  }
}
