import { requireAdminSession } from '@/lib/auth/guards';
import { ListVerificationsQuerySchema } from '@/modules/verification/verification.dto';
import { VerificationService } from '@/modules/verification/verification.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const parsed = ListVerificationsQuerySchema.safeParse({
      status: searchParams.get('status') ?? undefined,
      sort: searchParams.get('sort') ?? undefined,
      district_id: searchParams.get('district_id')?.trim() || undefined,
      village_id: searchParams.get('village_id')?.trim() || undefined,
      page: searchParams.get('page') ?? undefined,
      limit: searchParams.get('limit') ?? undefined,
    });

    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Parameter antrean verifikasi tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new VerificationService();
    const data = await service.listVerifications(parsed.data);
    return jsonSuccess(data, 'Daftar antrean verifikasi TPS berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat daftar antrean verifikasi TPS.', 500);
  }
}
