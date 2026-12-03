import { requireAdminSession } from '@/lib/auth/guards';
import { VerificationService } from '@/modules/verification/verification.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError('VALIDATION_ERROR', 'ID pengajuan TPS tidak valid.', 400);
    }

    const { searchParams } = new URL(request.url);
    const districtId = searchParams.get('district_id')?.trim() || undefined;
    if (districtId && !uuidSchema.safeParse(districtId).success) {
      return jsonError('VALIDATION_ERROR', 'Format district_id tidak valid.', 400);
    }

    const service = new VerificationService();
    const result = await service.getSubmissionDetail(id, districtId);
    if (!result.ok) {
      return jsonError(result.code, result.message, result.status);
    }

    return jsonSuccess(result.data, 'Detail verifikasi TPS berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat detail verifikasi TPS.', 500);
  }
}
