'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Vote,
} from 'lucide-react';
import { CloseRaceTable, type CloseRacesResponse } from '@/components/shared/CloseRaceTable';
import {
  MonitoringMatrix,
  type MonitoringCategory,
  type MonitoringVillagesResponse,
} from '@/components/shared/MonitoringMatrix';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { ScheduleStatus, TpsStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatNumberID, formatPercent } from '@/shared/utils/formatters';

type ActiveTab = 'REKAP' | 'MONITORING' | 'CLOSE_RACES';
type PublicDataStatus = 'VALID' | 'SEMENTARA' | 'BELUM_ADA_DATA';
type StatusFilter = 'ALL' | 'VALID' | 'SEMENTARA' | 'BELUM_ADA_DATA';

interface DistrictItem {
  id: string;
  name: string;
}

interface WinnerCandidateBrief {
  candidate_id: string;
  ballot_number: number;
  full_name: string;
  verified_votes: number;
  provisional_votes: number;
  total_votes: number;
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
  leading_candidate: WinnerCandidateBrief | null;
  runner_up_candidate: WinnerCandidateBrief | null;
  vote_margin: number | null;
  is_tie: boolean;
}

interface PimpinanOverviewResponse {
  summary: {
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
  };
  winners: {
    counts: {
      all: number;
      valid: number;
      sementara: number;
      belum_ada_data: number;
    };
    districts: DistrictItem[];
    winners: WinnerCardItem[];
  };
  monitoring: MonitoringVillagesResponse;
  close_races: CloseRacesResponse;
}

interface VillageDetailResponse {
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
  leading_candidate: WinnerCandidateBrief | null;
  is_tie: boolean;
  candidates: Array<{
    candidate_id: string;
    ballot_number: number;
    full_name: string;
    is_active: boolean;
    verified_votes: number;
    provisional_votes: number;
    total_votes: number;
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

function renderDataStatusBadge(status: PublicDataStatus) {
  if (status === 'VALID') {
    return (
      <Badge variant="valid">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Final Valid
      </Badge>
    );
  }
  if (status === 'SEMENTARA') {
    return (
      <Badge variant="draft">
        <Clock className="h-3 w-3" aria-hidden="true" />
        Sementara
      </Badge>
    );
  }
  return <Badge variant="neutral">Belum Ada Data</Badge>;
}

export default function PimpinanPortalPage() {
  const [overview, setOverview] = useState<PimpinanOverviewResponse | null>(null);
  const [isPublicRecapEnabled, setIsPublicRecapEnabled] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('REKAP');

  // Rekap 77 Desa filters
  const [rekapSearch, setRekapSearch] = useState('');
  const [rekapDistrictId, setRekapDistrictId] = useState('');
  const [rekapStatusFilter, setRekapStatusFilter] = useState<StatusFilter>('ALL');

  // Monitoring 77 Desa filters (client-side over overview.monitoring)
  const [monCategory, setMonCategory] = useState<MonitoringCategory>('ALL');
  const [monDistrictId, setMonDistrictId] = useState('');
  const [monSearch, setMonSearch] = useState('');

  // Loading & error states
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Village detail modal
  const [selectedVillageId, setSelectedVillageId] = useState<string | null>(null);
  const [villageDetail, setVillageDetail] = useState<VillageDetailResponse | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setIsRefreshing(true);
    setErrorMessage(null);

    try {
      const [overviewRes, sessionRes] = await Promise.all([
        apiClient.get<PimpinanOverviewResponse>('/api/v1/pimpinan/overview'),
        apiClient.get<{
          leader: { role: 'LEADER' } | null;
          is_public_recap_enabled: boolean;
        }>('/api/v1/auth/session'),
      ]);

      if (!sessionRes.leader) {
        window.location.replace('/pimpinan/login');
        return;
      }

      setOverview(overviewRes);
      setIsPublicRecapEnabled(sessionRes.is_public_recap_enabled);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        window.location.replace('/pimpinan/login');
        return;
      }
      setErrorMessage(
        err instanceof ApiClientError ? err.message : 'Gagal memuat data monitoring pimpinan.',
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initPortal() {
      try {
        const [overviewRes, sessionRes] = await Promise.all([
          apiClient.get<PimpinanOverviewResponse>('/api/v1/pimpinan/overview'),
          apiClient.get<{
            leader: { role: 'LEADER' } | null;
            is_public_recap_enabled: boolean;
          }>('/api/v1/auth/session'),
        ]);
        if (!active) return;

        if (!sessionRes.leader) {
          window.location.replace('/pimpinan/login');
          return;
        }

        setOverview(overviewRes);
        setIsPublicRecapEnabled(sessionRes.is_public_recap_enabled);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          window.location.replace('/pimpinan/login');
          return;
        }
        setErrorMessage(
          err instanceof ApiClientError ? err.message : 'Gagal memuat data monitoring pimpinan.',
        );
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void initPortal();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await apiClient.post('/api/v1/auth/leader/logout', {});
    } catch {
      // Redirect regardless so user returns cleanly to login page.
    } finally {
      window.location.replace('/pimpinan/login');
    }
  }

  async function openVillageModal(villageId: string) {
    setSelectedVillageId(villageId);
    setVillageDetail(null);
    setDetailError(null);
    setIsLoadingDetail(true);
    try {
      const detail = await apiClient.get<VillageDetailResponse>(
        `/api/v1/pimpinan/villages/${villageId}`,
      );
      setVillageDetail(detail);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        window.location.replace('/pimpinan/login');
        return;
      }
      setDetailError(
        err instanceof ApiClientError ? err.message : 'Gagal memuat rincian perolehan desa.',
      );
    } finally {
      setIsLoadingDetail(false);
    }
  }

  const filteredWinners = useMemo(() => {
    if (!overview) return [];
    const q = rekapSearch.trim().toLowerCase();
    return overview.winners.winners.filter((row) => {
      if (rekapDistrictId && row.district_id !== rekapDistrictId) return false;
      if (rekapStatusFilter !== 'ALL' && row.data_status !== rekapStatusFilter) return false;
      if (
        q &&
        !row.village_name.toLowerCase().includes(q) &&
        !row.district_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [overview, rekapSearch, rekapDistrictId, rekapStatusFilter]);

  const filteredMonitoringData = useMemo<MonitoringVillagesResponse | null>(() => {
    if (!overview) return null;
    const base = overview.monitoring;
    const q = monSearch.trim().toLowerCase();

    const filteredVillages = base.villages.filter((row) => {
      if (monDistrictId && row.district_id !== monDistrictId) return false;
      if (q && !row.village_name.toLowerCase().includes(q) && !row.district_name.toLowerCase().includes(q)) {
        return false;
      }
      if (monCategory === 'NEEDS_VERIFICATION') return row.pending_tps_count > 0;
      if (monCategory === 'HAS_DRAFT') return row.draft_tps_count > 0;
      if (monCategory === 'HAS_EMPTY_TPS') return row.empty_tps_count > 0;
      if (monCategory === 'NOT_STARTED') return row.is_not_started;
      if (monCategory === 'ALL_VERIFIED') return row.is_all_verified;
      return true;
    });

    return {
      ...base,
      villages: filteredVillages,
    };
  }, [overview, monCategory, monDistrictId, monSearch]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A8A] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold text-[#0F172A] sm:text-lg">
                  Portal Monitoring Pimpinan
                </h1>
                <Badge variant="pending">Hanya-Baca (Tanpa C1)</Badge>
                {isPublicRecapEnabled !== null && (
                  <Badge variant={isPublicRecapEnabled ? 'valid' : 'draft'}>
                    {isPublicRecapEnabled ? (
                      <>
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        Publik: Aktif
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                        Publik: Ditutup Sementara
                      </>
                    )}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-[#475569]">
                Pilkades Serentak Kabupaten Lombok Barat &bull; 77 Desa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadOverview()}
              isLoading={isRefreshing}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Segarkan
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoggingOut}
              className="border-red-200 text-[#B91C1C] hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {errorMessage && (
          <ToastBanner
            variant="error"
            title="Gagal Memuat Data"
            message={errorMessage}
            onDismiss={() => setErrorMessage(null)}
          />
        )}

        {isLoading && !overview ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-[#475569]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" aria-hidden="true" />
            Memuat data monitoring pimpinan...
          </div>
        ) : overview ? (
          <>
            {/* KPI Summary Row */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">Desa Final Valid</p>
                  <p className="mt-1 text-2xl font-bold text-[#15803D]">
                    {formatNumberID(overview.summary.final_valid_villages)}
                    <span className="text-sm font-normal text-[#475569]">
                      {' '}
                      / {formatNumberID(overview.summary.total_villages)}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Sementara: {formatNumberID(overview.summary.provisional_villages)} desa
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">TPS Masuk (Submit/Valid)</p>
                  <p className="mt-1 text-2xl font-bold text-[#1E3A8A]">
                    {formatNumberID(overview.summary.verified_tps + overview.summary.pending_tps)}
                    <span className="text-sm font-normal text-[#475569]">
                      {' '}
                      / {formatNumberID(overview.summary.total_tps)}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Terverifikasi:{' '}
                    {formatPercent(overview.summary.verified_tps, overview.summary.total_tps)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">Total Suara Masuk</p>
                  <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                    {formatNumberID(overview.summary.total_votes)}
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Sah Valid: {formatNumberID(overview.summary.total_verified_votes)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">Desa Selisih Tipis (≤10)</p>
                  <p className="mt-1 text-2xl font-bold text-[#B91C1C]">
                    {formatNumberID(overview.close_races.summary.close_total)}
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">Perlu perhatian pimpinan</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-[#475569]">Pembaruan Terakhir</p>
                  <p className="mt-1 text-sm font-bold text-[#0F172A]">
                    {formatDateWita(overview.summary.last_updated_at)}
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    {overview.summary.schedule_status.is_open
                      ? 'Masa Input Aktif'
                      : 'Masa Input Non-Aktif'}
                  </p>
                </CardContent>
              </Card>
            </section>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('REKAP')}
                className={cn(
                  'inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
                  activeTab === 'REKAP'
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'bg-white text-[#475569] ring-1 ring-slate-200 hover:bg-slate-50',
                )}
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                Rekap 77 Desa
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('MONITORING')}
                className={cn(
                  'inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
                  activeTab === 'MONITORING'
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'bg-white text-[#475569] ring-1 ring-slate-200 hover:bg-slate-50',
                )}
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Monitoring 77 Desa
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('CLOSE_RACES')}
                className={cn(
                  'inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
                  activeTab === 'CLOSE_RACES'
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'bg-white text-[#475569] ring-1 ring-slate-200 hover:bg-slate-50',
                )}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                Selisih Tipis (≤10)
                {overview.close_races.summary.close_total > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-bold',
                      activeTab === 'CLOSE_RACES'
                        ? 'bg-white/20 text-white'
                        : 'bg-red-100 text-[#B91C1C]',
                    )}
                  >
                    {overview.close_races.summary.close_total}
                  </span>
                )}
              </button>
            </div>

            {/* Tab 1: Rekap 77 Desa */}
            {activeTab === 'REKAP' && (
              <Card>
                <CardHeader>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <CardTitle>Rekapitulasi Perolehan Suara 77 Desa</CardTitle>
                      <CardDescription>
                        Klik kartu atau baris desa untuk melihat rincian perolehan per calon dan
                        status masing-masing TPS.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={rekapSearch}
                        onChange={(e) => setRekapSearch(e.target.value)}
                        placeholder="Cari nama desa atau kecamatan..."
                        aria-label="Cari nama desa atau kecamatan"
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <select
                      value={rekapDistrictId}
                      onChange={(e) => setRekapDistrictId(e.target.value)}
                      aria-label="Filter kecamatan"
                      className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="">Semua Kecamatan ({overview.winners.districts.length})</option>
                      {overview.winners.districts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.name}
                        </option>
                      ))}
                    </select>

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'ALL', label: `Semua (${overview.winners.counts.all})` },
                          { id: 'VALID', label: `Final (${overview.winners.counts.valid})` },
                          {
                            id: 'SEMENTARA',
                            label: `Sementara (${overview.winners.counts.sementara})`,
                          },
                          {
                            id: 'BELUM_ADA_DATA',
                            label: `Kosong (${overview.winners.counts.belum_ada_data})`,
                          },
                        ] as const
                      ).map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setRekapStatusFilter(chip.id)}
                          className={cn(
                            'rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
                            rekapStatusFilter === chip.id
                              ? 'bg-[#1E3A8A] text-white'
                              : 'bg-slate-100 text-[#475569] hover:bg-slate-200',
                          )}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredWinners.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-sm text-[#475569]">
                      Tidak ada desa yang cocok dengan filter pencarian.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {filteredWinners.map((item) => (
                        <button
                          key={item.village_id}
                          type="button"
                          onClick={() => void openVillageModal(item.village_id)}
                          className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-[#1E3A8A]/50 hover:shadow-md"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-medium text-[#475569]">
                                  Kec. {item.district_name}
                                </p>
                                <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#1E3A8A]">
                                  {item.village_name}
                                </h3>
                              </div>
                              {renderDataStatusBadge(item.data_status)}
                            </div>

                            {item.leading_candidate ? (
                              <div className="rounded-lg bg-slate-50 p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                                    {item.is_tie ? 'Imbang Posisi Teratas' : 'Peraih Suara Terbanyak'}
                                  </span>
                                  {item.vote_margin !== null && item.vote_margin <= 10 && (
                                    <Badge variant="locked">Selisih {item.vote_margin}</Badge>
                                  )}
                                </div>
                                <p className="mt-1 font-bold text-[#0F172A]">
                                  #{item.leading_candidate.ballot_number}{' '}
                                  {item.leading_candidate.full_name}
                                </p>
                                <p className="mt-0.5 text-xs font-semibold text-[#1E3A8A]">
                                  {formatNumberID(item.leading_candidate.total_votes)} suara
                                  {item.runner_up_candidate && (
                                    <span className="font-normal text-[#475569]">
                                      {' '}
                                      &bull; Posisi 2:{' '}
                                      {formatNumberID(item.runner_up_candidate.total_votes)} suara
                                    </span>
                                  )}
                                </p>
                              </div>
                            ) : (
                              <div className="rounded-lg bg-slate-50 p-3 text-xs text-[#475569]">
                                Belum ada suara masuk dari TPS.
                              </div>
                            )}
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-[#475569]">
                            <span>
                              TPS Valid: {item.verified_tps_count}/{item.tps_count}
                            </span>
                            <span>Total: {formatNumberID(item.total_votes)} suara</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 2: Monitoring 77 Desa */}
            {activeTab === 'MONITORING' && (
              <MonitoringMatrix
                data={filteredMonitoringData}
                isLoading={isRefreshing}
                category={monCategory}
                districtId={monDistrictId}
                search={monSearch}
                onCategoryChange={setMonCategory}
                onDistrictChange={setMonDistrictId}
                onSearchChange={setMonSearch}
                onRefresh={() => void loadOverview()}
              />
            )}

            {/* Tab 3: Selisih Tipis (<=10) */}
            {activeTab === 'CLOSE_RACES' && (
              <CloseRaceTable
                data={overview.close_races}
                isLoading={isRefreshing}
                onRefresh={() => void loadOverview()}
                onOpenVillageDetail={(villageId) => void openVillageModal(villageId)}
                onInspectInMonitoring={(villageName) => {
                  setMonCategory('ALL');
                  setMonDistrictId('');
                  setMonSearch(villageName);
                  setActiveTab('MONITORING');
                }}
              />
            )}
          </>
        ) : null}
      </main>

      {/* Village Detail Modal (No C1 Photos) */}
      <Modal
        open={Boolean(selectedVillageId)}
        title={
          villageDetail
            ? `Rincian Suara — ${villageDetail.village.village_name}`
            : 'Memuat Rincian Desa...'
        }
        description={
          villageDetail
            ? `Kecamatan ${villageDetail.village.district_name} • Hanya-baca (tanpa akses dokumen Form C1)`
            : undefined
        }
        onClose={() => {
          setSelectedVillageId(null);
          setVillageDetail(null);
          setDetailError(null);
        }}
        maxWidthClassName="max-w-3xl"
        footer={
          <Button
            variant="outline"
            onClick={() => {
              setSelectedVillageId(null);
              setVillageDetail(null);
              setDetailError(null);
            }}
          >
            Tutup
          </Button>
        }
      >
        {isLoadingDetail ? (
          <div className="flex items-center justify-center py-10 text-sm text-[#475569]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1E3A8A]" aria-hidden="true" />
            Memuat rincian perolehan suara desa...
          </div>
        ) : detailError ? (
          <ToastBanner variant="error" title="Gagal Memuat" message={detailError} />
        ) : villageDetail ? (
          <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {renderDataStatusBadge(villageDetail.data_status)}
                <span className="font-medium text-[#0F172A]">
                  TPS Valid: {villageDetail.village.verified_tps_count}/
                  {villageDetail.village.tps_count}
                </span>
                <span className="text-[#475569]">
                  &bull; Menunggu Verifikasi: {villageDetail.village.pending_tps_count}
                </span>
                <span className="text-[#475569]">
                  &bull; Draft: {villageDetail.village.draft_tps_count}
                </span>
              </div>
              <span className="font-bold text-[#1E3A8A]">
                Total Suara: {formatNumberID(villageDetail.totals.total_votes)}
              </span>
            </div>

            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                <Vote className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
                Perolehan Suara Calon Kepala Desa
              </h4>
              <div className="space-y-2">
                {villageDetail.candidates.map((cand, index) => {
                  const total = villageDetail.totals.total_votes;
                  const pct = total > 0 ? Math.round((cand.total_votes / total) * 1000) / 10 : 0;
                  const isLeader = index === 0 && cand.total_votes > 0;
                  return (
                    <div
                      key={cand.candidate_id}
                      className={cn(
                        'rounded-xl border p-3',
                        isLeader ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-white',
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#1E3A8A] text-xs font-bold text-white">
                            {cand.ballot_number}
                          </span>
                          <div>
                            <p className="font-bold text-[#0F172A]">{cand.full_name}</p>
                            <p className="text-xs text-[#475569]">
                              Sah Valid: {formatNumberID(cand.verified_votes)} &bull; Sementara:{' '}
                              {formatNumberID(cand.provisional_votes)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-bold text-[#0F172A]">
                            {formatNumberID(cand.total_votes)} suara
                          </p>
                          <p className="text-xs font-semibold text-[#1E3A8A]">{pct}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold text-[#0F172A]">
                Status Progress per TPS (Tanpa Foto C1)
              </h4>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {villageDetail.tps_statuses.map((tps) => (
                  <div
                    key={tps.tps_number}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <span className="text-xs font-bold text-[#0F172A]">
                      TPS {String(tps.tps_number).padStart(2, '0')}
                    </span>
                    <StatusBadge status={tps.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
