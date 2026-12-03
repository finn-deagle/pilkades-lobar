'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { C1Viewer } from '@/components/shared/C1Viewer';
import { CandidateRecapChart } from '@/components/shared/RecapChart';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { ScheduleStatus, TpsStatus } from '@/shared/types/api';
import { apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatNumberID } from '@/shared/utils/formatters';

type PublicDataStatus = 'VALID' | 'SEMENTARA' | 'BELUM_ADA_DATA';
type ChartMode = 'compare' | 'verified' | 'provisional';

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
  };
  leading_candidate: {
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    verified_votes: number;
    provisional_votes: number;
  } | null;
  is_tie: boolean;
  candidates: Array<{
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    is_active: boolean;
    verified_votes: number;
    provisional_votes: number;
    verified_percentage: number;
    provisional_percentage: number;
  }>;
  tps_statuses: Array<{
    tps_number: number;
    status: TpsStatus;
    submitted_at: string | null;
    verified_at: string | null;
    has_c1_photo: boolean;
    c1_signed_url: string | null;
    c1_uploaded_at: string | null;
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [chartMode, setChartMode] = useState<ChartMode>('compare');
  const [selectedTpsForC1, setSelectedTpsForC1] = useState<number | null>(null);

  const fetchVillageRecap = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!villageId) return;
      if (!opts?.silent) setIsRefreshing(true);
      try {
        const res = await apiClient.get<VillageRecapResponse>(
          `/api/v1/public/villages/${encodeURIComponent(villageId)}/recap`,
        );
        setData(res);
        setErrorMessage(null);
      } catch (err) {
        if (!opts?.silent) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Gagal memuat rincian rekap desa.',
          );
        }
      } finally {
        setIsLoading(false);
        if (!opts?.silent) setIsRefreshing(false);
      }
    },
    [villageId],
  );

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
        setErrorMessage(null);
      } catch (err) {
        if (!active) return;
        setErrorMessage(
          err instanceof Error ? err.message : 'Gagal memuat rincian rekap desa.',
        );
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [villageId]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        void fetchVillageRecap({ silent: true });
      }
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [fetchVillageRecap]);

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
        {isLoading ? (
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
                      Pembaruan terakhir: {formatDateWita(data.last_updated_at)}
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
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-medium text-[#475569]">TPS Terverifikasi</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#0F172A] tabular-nums">
                      {data.village.verified_tps_count}/{data.village.tps_count}
                    </p>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3">
                    <p className="text-xs font-medium text-[#1D4ED8]">Menunggu / Draft</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[#1D4ED8] tabular-nums">
                      {data.village.pending_tps_count} / {data.village.draft_tps_count}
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
                    </div>
                    <div className="flex gap-4 text-sm tabular-nums">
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
                      Bandingkan suara Valid (terverifikasi Admin) dan suara Sementara (total masuk).
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
                    {(
                      [
                        { id: 'compare', label: 'Perbandingan' },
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
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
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
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Status Pengisian per TPS & Foto Form C1 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Status Pengisian &amp; Bukti Form C1 per TPS ({data.village.tps_count} TPS)
                </CardTitle>
                <CardDescription>
                  Status keterisian TPS di Desa {data.village.village_name}. Ketuk{' '}
                  <strong>Lihat Foto C1</strong> pada TPS yang sudah berstatus{' '}
                  <strong>Terverifikasi (Valid)</strong> untuk melihat bukti dokumen Form C1.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {data.tps_statuses.map((tps) => (
                    <div
                      key={tps.tps_number}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="space-y-1.5">
                        <span className="block text-sm font-bold text-[#0F172A] tabular-nums">
                          TPS {tps.tps_number}
                        </span>
                        <StatusBadge status={tps.status} compact />
                      </div>

                      <div className="space-y-2">
                        {tps.verified_at ? (
                          <span className="block text-[10px] text-[#15803D]">
                            Valid: {formatDateWita(tps.verified_at)}
                          </span>
                        ) : tps.submitted_at ? (
                          <span className="block text-[10px] text-[#1D4ED8]">
                            Masuk: {formatDateWita(tps.submitted_at)} (C1 tampil setelah verifikasi)
                          </span>
                        ) : tps.status === 'DRAFT' ? (
                          <span className="block text-[10px] text-[#B45309]">
                            Foto C1 tampil setelah verifikasi
                          </span>
                        ) : (
                          <span className="block text-[10px] text-slate-400">Menunggu input</span>
                        )}

                        {tps.has_c1_photo && tps.c1_signed_url && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            fullWidth
                            className="min-h-[36px] border-teal-200 bg-teal-50/50 text-[#0F766E] hover:bg-teal-100/70"
                            onClick={() => setSelectedTpsForC1(tps.tps_number)}
                          >
                            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Lihat Foto C1</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* Modal Pratinjau Foto Form C1 Publik (Read-Only Signed URL 300 detik) */}
      {(() => {
        const activeTps =
          selectedTpsForC1 !== null
            ? (data?.tps_statuses.find((item) => item.tps_number === selectedTpsForC1) ?? null)
            : null;
        return (
          <Modal
            open={activeTps !== null}
            title={
              activeTps && data
                ? `Foto Bukti Form C1 — Desa ${data.village.village_name} TPS ${activeTps.tps_number}`
                : 'Foto Bukti Form C1'
            }
            description={
              activeTps
                ? `Status: ${activeTps.status === 'TERVERIFIKASI' ? 'Terverifikasi Admin (Valid)' : 'Menunggu Verifikasi Admin'}`
                : undefined
            }
            maxWidthClassName="max-w-3xl"
            onClose={() => setSelectedTpsForC1(null)}
            footer={
              <Button type="button" variant="outline" onClick={() => setSelectedTpsForC1(null)}>
                Tutup
              </Button>
            }
          >
            {activeTps && (
              <C1Viewer
                imageUrl={activeTps.c1_signed_url}
                uploadedAt={activeTps.c1_uploaded_at}
                title={`Form C1 Desa ${data?.village.village_name ?? ''} TPS ${activeTps.tps_number}`}
                onRefreshUrl={() => void fetchVillageRecap()}
              />
            )}
          </Modal>
        );
      })()}
    </div>
  );
}
