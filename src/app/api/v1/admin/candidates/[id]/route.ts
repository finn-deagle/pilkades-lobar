import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { UpdateCandidateSchema } from '@/modules/master/master.dto';
import { MasterService } from '@/modules/master/master.service';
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
      return jsonError('VALIDATION_ERROR', 'ID calon tidak valid.', 400);
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = UpdateCandidateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input pembaruan calon tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new MasterService();
    const result = await service.updateCandidate(
      id,
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(result.data, 'Data calon berhasil diperbarui.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memperbarui data calon.', 500);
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
      return jsonError('VALIDATION_ERROR', 'ID calon tidak valid.', 400);
    }

    const service = new MasterService();
    const result = await service.deleteCandidate(id, auth.admin, extractClientIp(request));
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(null, 'Calon berhasil dihapus.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menghapus calon.', 500);
  }
}
