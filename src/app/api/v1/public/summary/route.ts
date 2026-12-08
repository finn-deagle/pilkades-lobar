import { getSystemScheduleContext } from '@/lib/auth/guards';
import { RecapService } from '@/modules/recap/recap.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

const PUBLIC_CACHE_HEADER = 'public, max-age=0, s-maxage=30, stale-while-revalidate=60';

export async function GET() {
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

    const service = new RecapService();
    const data = await service.getPublicSummary();
    const response = jsonSuccess(data, 'Ringkasan progres rekapitulasi berhasil diambil.');
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADER);
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat ringkasan rekapitulasi publik.', 500);
  }
}
