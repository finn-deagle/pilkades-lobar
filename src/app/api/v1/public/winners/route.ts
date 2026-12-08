import { z } from 'zod';
import { getSystemScheduleContext } from '@/lib/auth/guards';
import { RecapService } from '@/modules/recap/recap.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';
import { uuidSchema } from '@/shared/utils/validators';

const PUBLIC_CACHE_HEADER = 'public, max-age=0, s-maxage=30, stale-while-revalidate=60';

const PublicWinnersQuerySchema = z
  .object({
    district_id: uuidSchema.optional(),
    search: z.string().trim().max(100, 'Kata kunci pencarian maksimal 100 karakter').optional(),
    status: z.enum(['ALL', 'VALID', 'SEMENTARA']).default('ALL'),
  })
  .strict();

export async function GET(request: Request) {
  try {
    const ctx = await getSystemScheduleContext();
    if (!ctx.is_public_recap_enabled) {
      const closed = jsonError(
        'FORBIDDEN',
        'Rekapitulasi publik sedang ditutup sementara oleh Admin selama proses pemilihan berlangsung.',
        403,
      );
      closed.headers.set('Cache-Control', 'public, max-age=0, s-maxage=15');
      return closed;
    }

    const { searchParams } = new URL(request.url);
    const parsed = PublicWinnersQuerySchema.safeParse({
      district_id: searchParams.get('district_id')?.trim() || undefined,
      search: searchParams.get('search')?.trim() || undefined,
      status: searchParams.get('status') ?? undefined,
    });

    if (!parsed.success) {
      return jsonError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Parameter query daftar pemenang tidak valid.',
        400,
        parsed.error.issues,
      );
    }

    const service = new RecapService();
    const data = await service.getPublicWinners(parsed.data);
    const response = jsonSuccess(data, 'Rekap daftar pemenang seluruh desa berhasil diambil.');
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADER);
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat daftar pemenang publik.', 500);
  }
}
