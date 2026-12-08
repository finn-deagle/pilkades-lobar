import { requireLeaderSession } from '@/lib/auth/guards';
import { RecapService } from '@/modules/recap/recap.service';
import { VerificationService } from '@/modules/verification/verification.service';
import { jsonError, jsonSuccess } from '@/shared/utils/response';

const DEFAULT_DISPUTE_MARGIN = 10;

export async function GET() {
  try {
    const auth = await requireLeaderSession();
    if (!auth.ok) return auth.response;

    const recap = new RecapService();
    const verification = new VerificationService();

    const [summary, winnersData, monitoring] = await Promise.all([
      recap.getPublicSummary(),
      recap.getPublicWinners({ status: 'ALL' }),
      verification.getMonitoringVillages({ category: 'ALL' }),
    ]);

    const villagesWithMargin = winnersData.winners
      .filter(
        (w) =>
          w.data_status !== 'BELUM_ADA_DATA' &&
          w.vote_margin !== null &&
          w.leading_candidate !== null &&
          w.runner_up_candidate !== null,
      )
      .sort((a, b) => {
        const marginDiff =
          (a.vote_margin ?? Number.MAX_SAFE_INTEGER) -
          (b.vote_margin ?? Number.MAX_SAFE_INTEGER);
        if (marginDiff !== 0) return marginDiff;
        if (a.data_status !== b.data_status) {
          return a.data_status === 'VALID' ? -1 : 1;
        }
        return a.village_name.localeCompare(b.village_name, 'id');
      });

    const closeVillages = villagesWithMargin.filter(
      (v) => (v.vote_margin ?? Number.MAX_SAFE_INTEGER) <= DEFAULT_DISPUTE_MARGIN,
    );

    const response = jsonSuccess(
      {
        summary,
        winners: winnersData,
        monitoring,
        close_races: {
          summary: {
            default_threshold: DEFAULT_DISPUTE_MARGIN,
            close_total: closeVillages.length,
            close_valid: closeVillages.filter((v) => v.data_status === 'VALID').length,
            close_provisional: closeVillages.filter((v) => v.data_status === 'SEMENTARA').length,
            tied_total: villagesWithMargin.filter((v) => v.vote_margin === 0).length,
            monitored_total: villagesWithMargin.length,
          },
          districts: winnersData.districts,
          villages: villagesWithMargin,
        },
      },
      'Data monitoring Pimpinan berhasil diambil.',
    );
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch {
    return jsonError('INTERNAL_ERROR', 'Gagal memuat data portal Pimpinan.', 500);
  }
}
