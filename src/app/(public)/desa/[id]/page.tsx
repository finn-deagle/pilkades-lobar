'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { CandidateRecapChart } from '@/components/shared/RecapChart';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { ScheduleStatus, TpsStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatNumberID } from '@/shared/utils/formatters';

type PublicDataStatus = 'VALID' | 'SEMENTARA' | 'BELUM_ADA_DATA';
type ChartMode = 'compare' | 'total' | 'verified' | 'provisional';

interface VillageRecapResponse {
  village: {
    village_id: string;
    village_name: string;
    district_id: string;
    district_name: string;
    tps_count: number;
    draft_tps_count: number;
    pending_tps_count: number;
    verified_tps_count: number;
    entered_tps_count: number;
    is_final_valid: boolean;
  };
  data_status: PublicDataStatus;
  totals: {
    total_verified_votes: number;
    total_provisional_votes: number;
    total_votes: number;
  };
  leading_candidate: {
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    verified_votes: number;
    provisional_votes: number;
    total_votes: number;
  } | null;
  is_tie: boolean;
  candidates: Array<{
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    is_active: boolean;
    verified_votes: number;
    provisional_votes: number;
    total_votes: number;
    verified_percentage: number;
    provisional_percentage: number;
    total_percentage: number;
  }>;
  tps_statuses: Array<{
    tps_number: number;
    status: TpsStatus;
    submitted_at: string | null;
    verified_at: string | null;
  }>;
  schedule_status: ScheduleStatus;
  last_updated_at: string | null;
}

export default function VillageRecapDetailPage() {
  const params = useParams<{ id: string }>();
  const villageId = params.id;

  const [data, setData] = useState<VillageRecapResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isPublicClosed, setIsPublicClosed] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [chartMode, setChartMode] = useState<ChartMode>('compare');

  const voteMargins = useMemo(() => {
    if (!data || data.candidates.length < 2) {
      return null;
    }

    const byVerified = [...data.candidates].sort(
      (a, b) => b.verified_votes - a.verified_votes || a.ballot_number - b.ballot_number,
    );
    const byTotal = [...data.candidates].sort(
      (a, b) => b.total_votes - a.total_votes || a.ballot_number - b.ballot_number,
    );

    const vLeader = byVerified[0];
    const vRunnerUp = byVerified[1];
    const tLeader = byTotal[0];
    const tRunnerUp = byTotal[1];

    return {
      hasVerified: vLeader.verified_votes > 0,
      vLeader,
      vRunnerUp,
      vMargin: vLeader.verified_votes - vRunnerUp.verified_votes,
      hasTotal: tLeader.total_votes > 0,
      tLeader,
      tRunnerUp,
      tMargin: tLeader.total_votes - tRunnerUp.total_votes,
    };
  }, [data]);

  async function fetchVillageRecap() {
    if (!villageId) return;
    setIsRefreshing(true);
    try {
      const res = await apiClient.get<VillageRecapResponse>(
        `/api/v1/public/villages/${encodeURIComponent(villageId)}/recap`,
      );
      setData(res);
      setIsPublicClosed(false);
      setErrorMessage(null);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 403) {
        setIsPublicClosed(true);
        setErrorMessage(null);
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'Gagal memuat rincian rekap desa.',
        );
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    if (!villageId) return;
    let active = true;
    async function load() {
      try {
        const res = await apiClient.get<VillageRecapResponse>(
          `/api/v1/public/villages/${encodeURIComponent(villageId)}/recap`,
        );
        if (!active) return;
        setData(res);
        setIsPublicClosed(false);
        setErrorMessage(null);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 403) {
          setIsPublicClosed(true);
          setErrorMessage(null);
        } else {
          setErrorMessage(
            err instanceof Error ? err.message : 'Gagal memuat rincian rekap desa.',
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [villageId]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Rekap 77 Desa</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/operator/login"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 text-xs font-semibold text-[#0F766E]"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Operator</span>
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-[#0F172A]"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5">
        {isPublicClosed ? (
          <Card className="mx-auto max-w-xl border-amber-200 bg-white">
            <CardContent className="space-y-4 px-6 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-[#B45309]">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-extrabold text-[#0F172A]">
                  Rekapitulasi Publik Ditutup Sementara
                </h1>
                <p className="text-sm text-[#475569]">
                  Rincian perolehan suara desa sedang dalam proses verifikasi panitia dan akan
                  dibuka kembali setelah pelaksanaan selesai.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  isLoading={isRefreshing}
                  onClick={() => void fetchVillageRecap()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Coba Lagi</span>
                </Button>
                <Link
                  href="/"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0F766E] px-4 text-sm font-semibold text-white"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#475569]">Memuat rincian suara desa...</p>
          </div>
        ) : errorMessage || !data ? (
          <ToastBanner
            variant="error"
            title="Data desa tidak tersedia"
            message={errorMessage ?? 'Desa tidak ditemukan.'}
            action={
              <div className="flex gap-2">
                <Button size="sm" onClick={() => void fetchVillageRecap()}>
                  Coba Lagi
                </Button>
                <Link
                  href="/"
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-[#0F172A]"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            }
          />
        ) : (
          <>
            {/* Header Desa & Status Valid/Sementara */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-xl">
                        Desa {data.village.village_name}
                      </CardTitle>
                      {data.data_status === 'VALID' ? (
                        <Badge variant="valid">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>
                            DATA VALID ({data.village.verified_tps_count}/{data.village.tps_count} TPS)
                          </span>
                        </Badge>
                      ) : data.data_status === 'SEMENTARA' ? (
                        <Badge variant="draft">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>
                            DATA SEMENTARA ({data.village.verified_tps_count}/{data.village.tps_count} TPS Valid)
                          </span>
                        </Badge>
                      ) : (
                        <Badge variant="neutral">BELUM ADA DATA</Badge>
                      )}
                    </div>
                    <CardDescription className="mt-1">
                      Kec. {data.village.district_name} • Total {data.village.tps_count} TPS •
                      Pembaruan terakhir: {formatDateWita(data.last_updated_at)} • Tekan Segarkan
                      untuk pembaruan terbaru
                    </CardDescription>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    isLoading={isRefreshing}
                    onClick={() => void fetchVillageRecap()}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Segarkan</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-green-200 bg-green-50/60 p-3">
                    <p className="text-xs font-medium text-[#15803D]">Suara Valid</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#15803D] tabular-nums">
                      {formatNumberID(data.totals.total_verified_votes)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                    <p className="text-xs font-medium text-[#B45309]">Suara Sementara</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#B45309] tabular-nums">
                      {formatNumberID(data.totals.total_provisional_votes)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3">
                    <p className="text-xs font-medium text-[#0F766E]">Total Suara</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#0F766E] tabular-nums">
                      {formatNumberID(data.totals.total_votes)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-medium text-[#475569]">TPS Terverifikasi</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#0F172A] tabular-nums">
                      {data.village.verified_tps_count}/{data.village.tps_count}
                    </p>
                  </div>
                </div>

                {data.leading_candidate && (
                  <div
                    className={cn(
                      'flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4',
                      data.data_status === 'VALID'
                        ? 'border-green-300 bg-green-50/80'
                        : 'border-amber-300 bg-amber-50/70',
                    )}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                        <Award
                          className={cn(
                            'h-4 w-4',
                            data.data_status === 'VALID' ? 'text-[#15803D]' : 'text-[#B45309]',
                          )}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            data.data_status === 'VALID' ? 'text-[#15803D]' : 'text-[#B45309]'
                          }
                        >
                          {data.is_tie
                            ? 'Perolehan Sementara / Valid Imbang'
                            : data.data_status === 'VALID'
                              ? 'Pemenang Sah Desa (100% TPS Terverifikasi)'
                              : 'Calon Unggul Sementara'}
                        </span>
                      </div>
                      <p className="mt-1 text-base font-extrabold text-[#0F172A]">
                        Nomor Urut {data.leading_candidate.ballot_number} —{' '}
                        {data.leading_candidate.full_name}
                      </p>
                      {voteMargins && (voteMargins.hasVerified || voteMargins.hasTotal) && (
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold tabular-nums">
                          {voteMargins.hasVerified && (
                            <span className="text-[#15803D]">
                              {voteMargins.vMargin === 0
                                ? `Selisih Valid: Imbang (0 suara dgn No. ${voteMargins.vRunnerUp.ballot_number})`
                                : `Selisih Valid: Unggul +${formatNumberID(voteMargins.vMargin)} suara dari No. ${voteMargins.vRunnerUp.ballot_number} (${voteMargins.vRunnerUp.full_name})`}
                            </span>
                          )}
                          {data.data_status !== 'VALID' && voteMargins.hasTotal && (
                            <span className="text-[#0F766E]">
                              {voteMargins.tMargin === 0
                                ? `Selisih Total Suara: Imbang (0 suara dgn No. ${voteMargins.tRunnerUp.ballot_number})`
                                : `Selisih Total Suara: Unggul +${formatNumberID(voteMargins.tMargin)} suara dari No. ${voteMargins.tRunnerUp.ballot_number} (${voteMargins.tRunnerUp.full_name})`}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm tabular-nums">
                      <div>
                        <p className="text-[11px] font-semibold text-[#15803D]">Valid</p>
                        <p className="font-extrabold text-[#15803D]">
                          {formatNumberID(data.leading_candidate.verified_votes)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-[#B45309]">Sementara</p>
                        <p className="font-extrabold text-[#B45309]">
                          {formatNumberID(data.leading_candidate.provisional_votes)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-[#0F766E]">Total</p>
                        <p className="font-extrabold text-[#0F766E]">
                          {formatNumberID(data.leading_candidate.total_votes)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Grafik Perolehan Suara Calon */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">Grafik Perolehan Suara Calon</CardTitle>
                    <CardDescription>
                      Bandingkan suara Valid (terverifikasi), suara Sementara (draft &amp; menunggu
                      verifikasi), dan Total Suara.
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
                    {(
                      [
                        { id: 'compare', label: 'Perbandingan' },
                        { id: 'total', label: 'Total Suara' },
                        { id: 'verified', label: 'Hanya Valid' },
                        { id: 'provisional', label: 'Hanya Sementara' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setChartMode(tab.id)}
                        className={cn(
                          'min-h-[36px] rounded-lg px-2.5 text-xs font-bold transition',
                          chartMode === tab.id
                            ? 'bg-white text-[#0F766E] shadow-sm'
                            : 'text-[#475569] hover:text-[#0F172A]',
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CandidateRecapChart candidates={data.candidates} mode={chartMode} />
              </CardContent>
            </Card>

            {/* Rincian Suara per Calon */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Rincian Suara per Calon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.candidates.map((candidate) => (
                  <div
                    key={candidate.candidate_id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-xs font-bold text-white tabular-nums">
                          {candidate.ballot_number}
                        </span>
                        <span className="text-sm font-bold text-[#0F172A]">
                          {candidate.full_name}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs tabular-nums sm:text-sm">
                        <span className="font-bold text-[#15803D]">
                          Valid: {formatNumberID(candidate.verified_votes)} (
                          {candidate.verified_percentage.toFixed(1)}%)
                        </span>
                        <span className="font-bold text-[#B45309]">
                          Sementara: {formatNumberID(candidate.provisional_votes)} (
                          {candidate.provisional_percentage.toFixed(1)}%)
                        </span>
                        <span className="font-bold text-[#0F766E]">
                          Total: {formatNumberID(candidate.total_votes)} (
                          {candidate.total_percentage.toFixed(1)}%)
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                      <div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-[#15803D]"
                            style={{
                              width: `${Math.min(100, candidate.verified_percentage)}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-[#D97706]"
                            style={{
                              width: `${Math.min(100, candidate.provisional_percentage)}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-[#0F766E]"
                            style={{
                              width: `${Math.min(100, candidate.total_percentage)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {voteMargins && (voteMargins.hasVerified || voteMargins.hasTotal) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200/80 pt-2 text-[11px] font-semibold tabular-nums">
                        {voteMargins.hasVerified && (
                          <span className="text-[#15803D]">
                            {candidate.candidate_id === voteMargins.vLeader.candidate_id
                              ? voteMargins.vMargin === 0
                                ? 'Selisih Valid: Imbang (0)'
                                : `Selisih Valid: Unggul +${formatNumberID(voteMargins.vMargin)} dari #2`
                              : `Selisih Valid: -${formatNumberID(voteMargins.vLeader.verified_votes - candidate.verified_votes)} dari #1`}
                          </span>
                        )}
                        {data.data_status !== 'VALID' && voteMargins.hasTotal && (
                          <span className="text-[#0F766E]">
                            {candidate.candidate_id === voteMargins.tLeader.candidate_id
                              ? voteMargins.tMargin === 0
                                ? 'Selisih Total: Imbang (0)'
                                : `Selisih Total: Unggul +${formatNumberID(voteMargins.tMargin)} dari #2`
                              : `Selisih Total: -${formatNumberID(voteMargins.tLeader.total_votes - candidate.total_votes)} dari #1`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Status Pengisian per TPS (Read-Only Tanpa Info Privat) */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Status Pengisian per TPS ({data.village.tps_count} TPS)
                </CardTitle>
                <CardDescription>
                  Status keterisian &amp; verifikasi setiap TPS di Desa {data.village.village_name}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {data.tps_statuses.map((tps) => (
                    <div
                      key={tps.tps_number}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                        TPS {tps.tps_number}
                      </span>
                      <StatusBadge status={tps.status} compact />
                      {tps.verified_at ? (
                        <span className="text-[10px] text-[#15803D]">
                          Valid: {formatDateWita(tps.verified_at)}
                        </span>
                      ) : tps.submitted_at ? (
                        <span className="text-[10px] text-[#1D4ED8]">
                          Masuk: {formatDateWita(tps.submitted_at)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Menunggu input</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
