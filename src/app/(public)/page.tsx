'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  LayoutList,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  DistrictProgressChart,
  type DistrictChartItem,
} from '@/components/shared/RecapChart';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { ScheduleStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatNumberID, formatPercent, formatShortDateID } from '@/shared/utils/formatters';

type PublicDataStatus = 'VALID' | 'SEMENTARA' | 'BELUM_ADA_DATA';
type StatusFilter = 'ALL' | 'VALID' | 'SEMENTARA';
type ViewTab = 'list' | 'charts';

interface DistrictItem {
  id: string;
  name: string;
}

interface PublicSummaryResponse {
  total_districts: number;
  total_villages: number;
  final_valid_villages: number;
  provisional_villages: number;
  not_started_villages: number;
  total_tps: number;
  verified_tps: number;
  pending_tps: number;
  draft_tps: number;
  entered_tps: number;
  empty_tps: number;
  total_candidates: number;
  total_verified_votes: number;
  total_provisional_votes: number;
  total_votes: number;
  schedule_status: ScheduleStatus;
  last_updated_at: string | null;
  districts: DistrictItem[];
}

interface WinnerCardItem {
  village_id: string;
  district_id: string;
  district_name: string;
  village_name: string;
  tps_count: number;
  verified_tps_count: number;
  provisional_tps_count: number;
  pending_tps_count: number;
  draft_tps_count: number;
  candidates_count: number;
  total_verified_votes: number;
  total_provisional_votes: number;
  total_votes: number;
  data_status: PublicDataStatus;
  leading_candidate: {
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    verified_votes: number;
    provisional_votes: number;
    total_votes: number;
  } | null;
  runner_up_candidate: {
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    verified_votes: number;
    provisional_votes: number;
    total_votes: number;
  } | null;
  vote_margin: number | null;
  is_tie: boolean;
}

interface PublicWinnersResponse {
  counts: {
    all: number;
    valid: number;
    sementara: number;
    belum_ada_data: number;
  };
  districts: DistrictItem[];
  winners: WinnerCardItem[];
}

function StatusDataBadge({
  status,
  verifiedTps,
  tpsCount,
}: {
  status: PublicDataStatus;
  verifiedTps: number;
  tpsCount: number;
}) {
  if (status === 'VALID') {
    return (
      <Badge variant="valid">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>
          VALID ({verifiedTps}/{tpsCount} TPS)
        </span>
      </Badge>
    );
  }
  if (status === 'SEMENTARA') {
    return (
      <Badge variant="draft">
        <Clock className="h-3 w-3" aria-hidden="true" />
        <span>
          SEMENTARA ({verifiedTps}/{tpsCount} Valid)
        </span>
      </Badge>
    );
  }
  return <Badge variant="neutral">BELUM ADA DATA (0/{tpsCount} TPS)</Badge>;
}

export default function PublicRecapHomePage() {
  const [summary, setSummary] = useState<PublicSummaryResponse | null>(null);
  const [winnersData, setWinnersData] = useState<PublicWinnersResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isPublicClosed, setIsPublicClosed] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [districtId, setDistrictId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [viewTab, setViewTab] = useState<ViewTab>('list');

  async function fetchAllPublicData() {
    setIsRefreshing(true);
    try {
      const [summaryRes, winnersRes] = await Promise.all([
        apiClient.get<PublicSummaryResponse>('/api/v1/public/summary'),
        apiClient.get<PublicWinnersResponse>('/api/v1/public/winners?status=ALL'),
      ]);
      setSummary(summaryRes);
      setWinnersData(winnersRes);
      setIsPublicClosed(false);
      setErrorMessage(null);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 403) {
        setIsPublicClosed(true);
        setErrorMessage(null);
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'Gagal memuat data rekapitulasi publik.',
        );
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [summaryRes, winnersRes] = await Promise.all([
          apiClient.get<PublicSummaryResponse>('/api/v1/public/summary'),
          apiClient.get<PublicWinnersResponse>('/api/v1/public/winners?status=ALL'),
        ]);
        if (!active) return;
        setSummary(summaryRes);
        setWinnersData(winnersRes);
        setIsPublicClosed(false);
        setErrorMessage(null);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 403) {
          setIsPublicClosed(true);
          setErrorMessage(null);
        } else {
          setErrorMessage(
            err instanceof Error ? err.message : 'Gagal memuat data rekapitulasi publik.',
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
  }, []);

  const baseFilteredWinners = useMemo(() => {
    const items = winnersData?.winners ?? [];
    const q = searchTerm.trim().toLowerCase();

    return items.filter((item) => {
      if (districtId && item.district_id !== districtId) return false;
      if (!q) return true;
      return (
        item.village_name.toLowerCase().includes(q) ||
        item.district_name.toLowerCase().includes(q) ||
        (item.leading_candidate?.full_name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [winnersData, districtId, searchTerm]);

  const counts = useMemo(() => {
    let valid = 0;
    let sementara = 0;
    let belumAdaData = 0;

    for (const item of baseFilteredWinners) {
      if (item.data_status === 'VALID') valid += 1;
      else if (item.data_status === 'SEMENTARA') sementara += 1;
      else belumAdaData += 1;
    }

    return {
      all: baseFilteredWinners.length,
      valid,
      sementara,
      belum_ada_data: belumAdaData,
    };
  }, [baseFilteredWinners]);

  const filteredWinners = useMemo(() => {
    if (statusFilter === 'ALL') return baseFilteredWinners;
    return baseFilteredWinners.filter((item) => item.data_status === statusFilter);
  }, [baseFilteredWinners, statusFilter]);

  const districtChartItems: DistrictChartItem[] = useMemo(() => {
    const byDistrict = new Map<
      string,
      {
        district_name: string;
        valid_villages: number;
        provisional_villages: number;
        empty_villages: number;
        total_tps: number;
        verified_tps: number;
        verified_votes: number;
        provisional_votes: number;
      }
    >();

    for (const item of filteredWinners) {
      const current = byDistrict.get(item.district_id) ?? {
        district_name: item.district_name,
        valid_villages: 0,
        provisional_villages: 0,
        empty_villages: 0,
        total_tps: 0,
        verified_tps: 0,
        verified_votes: 0,
        provisional_votes: 0,
      };

      if (item.data_status === 'VALID') current.valid_villages += 1;
      else if (item.data_status === 'SEMENTARA') current.provisional_villages += 1;
      else current.empty_villages += 1;

      current.total_tps += item.tps_count;
      current.verified_tps += item.verified_tps_count;
      current.verified_votes += item.total_verified_votes;
      current.provisional_votes += item.total_provisional_votes;
      byDistrict.set(item.district_id, current);
    }

    return Array.from(byDistrict.values()).sort((a, b) =>
      a.district_name.localeCompare(b.district_name, 'id'),
    );
  }, [filteredWinners]);

  const districtStatsTable = useMemo(() => {
    const byDistrict = new Map<
      string,
      {
        district_id: string;
        district_name: string;
        villages: number;
        valid_villages: number;
        total_tps: number;
        verified_tps: number;
        verified_votes: number;
        provisional_votes: number;
        total_votes: number;
      }
    >();

    for (const item of filteredWinners) {
      const current = byDistrict.get(item.district_id) ?? {
        district_id: item.district_id,
        district_name: item.district_name,
        villages: 0,
        valid_villages: 0,
        total_tps: 0,
        verified_tps: 0,
        verified_votes: 0,
        provisional_votes: 0,
        total_votes: 0,
      };
      current.villages += 1;
      if (item.data_status === 'VALID') current.valid_villages += 1;
      current.total_tps += item.tps_count;
      current.verified_tps += item.verified_tps_count;
      current.verified_votes += item.total_verified_votes;
      current.provisional_votes += item.total_provisional_votes;
      current.total_votes += item.total_votes;
      byDistrict.set(item.district_id, current);
    }

    return Array.from(byDistrict.values()).sort((a, b) =>
      a.district_name.localeCompare(b.district_name, 'id'),
    );
  }, [filteredWinners]);

  const districts = summary?.districts ?? winnersData?.districts ?? [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* Navbar Publik Mobile-First */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-xs font-extrabold text-white">
              PL
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[#0F172A] sm:text-base">
                Pilkades Lobar 2026
              </p>
              <p className="truncate text-[11px] text-[#475569]">
                Rekapitulasi Resmi Suara 77 Desa • Kabupaten Lombok Barat
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/operator/login"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 text-xs font-semibold text-[#0F766E] hover:bg-teal-100"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Input TPS</span>
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5">
        {isPublicClosed ? (
          <Card className="mx-auto max-w-2xl border-amber-200 bg-white">
            <CardContent className="space-y-4 px-6 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-[#B45309]">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg font-extrabold text-[#0F172A] sm:text-xl">
                  Rekapitulasi Publik Ditutup Sementara
                </h1>
                <p className="text-sm text-[#475569]">
                  Saat ini proses penginputan dan verifikasi suara Pilkades di 77 desa sedang
                  berlangsung. Hasil rekapitulasi resmi akan dibuka untuk umum setelah seluruh
                  tahapan selesai.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  isLoading={isRefreshing}
                  onClick={() => void fetchAllPublicData()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Cek Status Lagi</span>
                </Button>
                <Link
                  href="/operator/login"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#0D625B]"
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Portal Operator</span>
                </Link>
                <Link
                  href="/admin/login"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Portal Admin</span>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
        {/* Banner Jadwal & Pembaruan Terakhir */}
        {summary && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2.5">
              <CalendarClock className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-[#0F172A]">
                  Jadwal Pelaksanaan: {formatShortDateID(summary.schedule_status.election_date)} • Mulai{' '}
                  {summary.schedule_status.election_start_time} WITA
                </span>
                <p className="text-[11px] text-[#475569]">
                  Pembaruan terakhir: {formatDateWita(summary.last_updated_at)} • Tekan Segarkan untuk
                  data terbaru
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {summary.schedule_status.is_open ? (
                <Badge variant="valid">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>HARI PELAKSANAAN AKTIF</span>
                </Badge>
              ) : (
                <Badge variant="locked">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>INPUT TERKUNCI</span>
                </Badge>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isRefreshing}
                onClick={() => void fetchAllPublicData()}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Segarkan</span>
              </Button>
            </div>
          </div>
        )}

        {errorMessage && (
          <ToastBanner
            variant="error"
            title="Gagal memuat rekapitulasi"
            message={errorMessage}
            action={
              <Button size="sm" onClick={() => void fetchAllPublicData()}>
                Coba Lagi
              </Button>
            }
          />
        )}

        {/* 4 KPI Utama */}
        {summary && (
          <section aria-label="Ringkasan Progres Kabupaten" className="space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">Desa Final Valid (100%)</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#15803D] tabular-nums">
                    {formatNumberID(summary.final_valid_villages)}
                    <span className="text-sm font-semibold text-[#475569]">
                      {' '}
                      / {summary.total_villages}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#475569]">
                    {summary.provisional_villages} desa masih sementara
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">TPS Terverifikasi Admin</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A] tabular-nums">
                    {formatNumberID(summary.verified_tps)}
                    <span className="text-sm font-semibold text-[#475569]">
                      {' '}
                      / {formatNumberID(summary.total_tps)}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#475569]">
                    {formatPercent(summary.verified_tps, summary.total_tps)} terverifikasi C1
                  </p>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50/40">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-[#15803D]">Total Suara Valid</p>
                    <Badge variant="valid" className="text-[10px]">
                      Valid
                    </Badge>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-[#15803D] tabular-nums">
                    {formatNumberID(summary.total_verified_votes)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#15803D]/80">
                    Hanya TPS lolos verifikasi Admin
                  </p>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-amber-50/40">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-[#B45309]">Suara Sementara</p>
                    <Badge variant="draft" className="text-[10px]">
                      Sementara
                    </Badge>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-[#B45309] tabular-nums">
                    {formatNumberID(summary.total_provisional_votes)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#B45309]/80">
                    Dari {summary.pending_tps} menunggu &amp; {summary.draft_tps} draft
                  </p>
                </CardContent>
              </Card>

              <Card className="col-span-2 border-teal-200 bg-teal-50/50 lg:col-span-1">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-[#0F766E]">Total Suara</p>
                    <Badge variant="neutral" className="text-[10px]">
                      Valid + Sementara
                    </Badge>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F766E] tabular-nums">
                    {formatNumberID(summary.total_votes)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#0F766E]/80">
                    Akumulasi suara valid &amp; sementara
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Penjelasan Transparansi Status */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" />
                <strong>Valid:</strong> Suara dari TPS yang telah diperiksa &amp; disetujui Admin berdasarkan Form C1.
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                <strong>Sementara:</strong> Suara dari TPS berstatus Draft &amp; Menunggu Verifikasi (menjadi 0 saat seluruh TPS terverifikasi).
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" />
                <strong>Total Suara:</strong> Penjumlahan suara Valid + Sementara yang telah masuk.
              </span>
            </div>
          </section>
        )}

        {/* Filter Pencarian, Kecamatan, Status & Tab Tampilan */}
        <Card>
          <CardContent className="space-y-3.5 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama desa, kecamatan, atau calon..."
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-base text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>

              <div className="sm:col-span-6">
                <select
                  aria-label="Filter Kecamatan"
                  value={districtId}
                  onChange={(e) => setDistrictId(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                >
                  <option value="">Semua Kecamatan ({districts.length})</option>
                  {districts.map((dist) => (
                    <option key={dist.id} value={dist.id}>
                      Kec. {dist.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Filter Status Keabsahan */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'ALL', label: `Semua (${counts.all})` },
                    { id: 'VALID', label: `Valid (${counts.valid})` },
                    { id: 'SEMENTARA', label: `Sementara (${counts.sementara})` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={cn(
                      'min-h-[40px] rounded-lg border px-3 text-xs font-semibold transition sm:text-sm',
                      statusFilter === pill.id
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50',
                    )}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {/* Switch Daftar vs Grafik */}
              <div className="flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewTab('list')}
                  className={cn(
                    'inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition sm:text-sm',
                    viewTab === 'list'
                      ? 'bg-white text-[#0F766E] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]',
                  )}
                >
                  <LayoutList className="h-4 w-4" aria-hidden="true" />
                  <span>Daftar Pemenang</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewTab('charts')}
                  className={cn(
                    'inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition sm:text-sm',
                    viewTab === 'charts'
                      ? 'bg-white text-[#0F766E] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]',
                  )}
                >
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  <span>Grafik Kecamatan</span>
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Konten Utama */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              />
            ))}
          </div>
        ) : viewTab === 'list' ? (
          filteredWinners.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#475569]">
                Tidak ada desa yang cocok dengan pencarian atau filter status yang dipilih.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {filteredWinners.map((item) => {
                const verifiedPct =
                  item.tps_count > 0
                    ? Math.round((item.verified_tps_count / item.tps_count) * 100)
                    : 0;

                return (
                  <Card
                    key={item.village_id}
                    className="flex flex-col justify-between transition hover:border-[#0F766E]/50"
                  >
                    <CardHeader className="space-y-2 pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <CardTitle className="truncate text-base">
                            Desa {item.village_name}
                          </CardTitle>
                          <CardDescription>
                            Kec. {item.district_name} • {item.candidates_count} Calon •{' '}
                            {item.tps_count} TPS
                          </CardDescription>
                        </div>
                      </div>
                      <div>
                        <StatusDataBadge
                          status={item.data_status}
                          verifiedTps={item.verified_tps_count}
                          tpsCount={item.tps_count}
                        />
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between space-y-3 pt-3">
                      {/* Highlight Calon Unggul / Pemenang */}
                      {item.leading_candidate ? (
                        <div
                          className={cn(
                            'rounded-xl border p-3',
                            item.data_status === 'VALID'
                              ? 'border-green-200 bg-green-50/70'
                              : 'border-amber-200 bg-amber-50/60',
                          )}
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                            <Award
                              className={cn(
                                'h-3.5 w-3.5',
                                item.data_status === 'VALID'
                                  ? 'text-[#15803D]'
                                  : 'text-[#B45309]',
                              )}
                              aria-hidden="true"
                            />
                            <span
                              className={
                                item.data_status === 'VALID'
                                  ? 'text-[#15803D]'
                                  : 'text-[#B45309]'
                              }
                            >
                              {item.is_tie
                                ? 'Perolehan Imbang (Seri)'
                                : item.data_status === 'VALID'
                                  ? 'Pemenang Terverifikasi'
                                  : 'Unggul Sementara'}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-extrabold text-[#0F172A]">
                            #{item.leading_candidate.ballot_number} —{' '}
                            {item.leading_candidate.full_name}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
                            <span className="font-semibold text-[#15803D]">
                              Valid: {formatNumberID(item.leading_candidate.verified_votes)}
                            </span>
                            <span className="font-semibold text-[#B45309]">
                              Sementara: {formatNumberID(item.leading_candidate.provisional_votes)}
                            </span>
                            <span className="font-semibold text-[#0F766E]">
                              Total: {formatNumberID(item.leading_candidate.total_votes)}
                            </span>
                          </div>
                          {item.vote_margin !== null && item.runner_up_candidate && (
                            <p className="mt-1 text-[11px] font-semibold text-[#475569] tabular-nums">
                              {item.vote_margin === 0
                                ? `Imbang (0 suara) dgn #${item.runner_up_candidate.ballot_number}`
                                : `Selisih +${formatNumberID(item.vote_margin)} suara dari #${item.runner_up_candidate.ballot_number}`}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-[#475569]">
                          Belum ada perolehan suara masuk untuk desa ini.
                        </div>
                      )}

                      {/* Progres TPS & Tautan Detail */}
                      <div className="space-y-2.5 pt-1">
                        <div>
                          <div className="mb-1 flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
                            <span>
                              Masuk: {item.provisional_tps_count}/{item.tps_count} TPS • Terverifikasi:{' '}
                              {item.verified_tps_count}
                            </span>
                            <span className="font-bold text-[#0F172A]">{verifiedPct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#15803D] transition-all"
                              style={{ width: `${verifiedPct}%` }}
                            />
                          </div>
                        </div>

                        <Link
                          href={`/desa/${item.village_id}`}
                          className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-[#0F766E] transition hover:border-[#0F766E] hover:bg-teal-50/50"
                        >
                          <span>Lihat Grafik &amp; Rincian TPS</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Grafik Status Desa per Kecamatan</CardTitle>
                <CardDescription>
                  Perbandingan jumlah desa berstatus Valid 100%, Sementara, dan Belum Ada Data
                  pada setiap kecamatan.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DistrictProgressChart items={districtChartItems} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Ringkasan Rekap per Kecamatan</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto p-0">
                <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                  <thead className="border-y border-slate-200 bg-slate-50 text-[#475569]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Kecamatan</th>
                      <th className="px-4 py-3 font-semibold text-right">Desa Valid</th>
                      <th className="px-4 py-3 font-semibold text-right">TPS Valid</th>
                      <th className="px-4 py-3 font-semibold text-right text-[#15803D]">
                        Suara Valid
                      </th>
                      <th className="px-4 py-3 font-semibold text-right text-[#B45309]">
                        Suara Sementara
                      </th>
                      <th className="px-4 py-3 font-semibold text-right text-[#0F766E]">
                        Total Suara
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {districtStatsTable.map((row) => (
                      <tr key={row.district_id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-bold text-[#0F172A]">
                          Kec. {row.district_name}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {row.valid_villages}/{row.villages}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatNumberID(row.verified_tps)}/{formatNumberID(row.total_tps)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#15803D] tabular-nums">
                          {formatNumberID(row.verified_votes)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#B45309] tabular-nums">
                          {formatNumberID(row.provisional_votes)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#0F766E] tabular-nums">
                          {formatNumberID(row.total_votes)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        )}
          </>
        )}
      </main>
    </div>
  );
}
