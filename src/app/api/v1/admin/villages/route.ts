import { requireAdminSession } from '@/lib/auth/guards';
import { extractClientIp } from '@/modules/audit/audit.service';
import { CreateVillageSchema } from '@/modules/master/master.dto';
import { MasterService } from '@/modules/master/master.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const districtParam = searchParams.get('district_id')?.trim();
    const searchParam = searchParams.get('search')?.trim();

    if (districtParam && !uuidSchema.safeParse(districtParam).success) {
      return jsonError('VALIDATION_ERROR', 'Format district_id tidak valid.', 400);
    }

    const service = new MasterService();
    const data = await service.getVillagesAndDistricts({
      districtId: districtParam || undefined,
      search: searchParam || undefined,
    });
    return jsonSuccess(data, 'Daftar desa dan kecamatan berhasil diambil.');
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat data master desa.', 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body: unknown = await request.json().catch(() => null);
    const parsed = CreateVillageSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Input desa tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new MasterService();
    const result = await service.createVillage(
      parsed.data,
      auth.admin,
      extractClientIp(request),
    );
    if (!result.ok) return jsonError(result.code, result.message, result.status);

    return jsonSuccess(result.data, 'Desa berhasil ditambahkan.', 201);
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal menambahkan desa.', 500);
  }
}
