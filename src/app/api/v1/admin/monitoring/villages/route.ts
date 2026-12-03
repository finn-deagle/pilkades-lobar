import { requireAdminSession } from '@/lib/auth/guards';
import { MonitoringVillagesQuerySchema } from '@/modules/verification/verification.dto';
import { VerificationService } from '@/modules/verification/verification.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const parsed = MonitoringVillagesQuerySchema.safeParse({
      category: searchParams.get('category') ?? undefined,
      district_id: searchParams.get('district_id')?.trim() || undefined,
      search: searchParams.get('search')?.trim() || undefined,
    });

    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Parameter monitoring desa tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new VerificationService();
    const data = await service.getMonitoringVillages(parsed.data);
    return jsonSuccess(data, 'Data monitoring 77 desa berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat data monitoring desa.', 500);
  }
}
