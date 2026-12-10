'use client';

import { useState } from 'react';
import { Check, Copy, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import type { TpsStatus } from '@/shared/types/api';
import { formatNumberID, formatPercent } from '@/shared/utils/formatters';

export type MonitoringCategory =
  | 'ALL'
  | 'NEEDS_VERIFICATION'
  | 'HAS_DRAFT'
  | 'HAS_EMPTY_TPS'
  | 'NOT_STARTED'
  | 'ALL_VERIFIED';

export interface MonitoringTpsCell {
  tps_number: number;
  status: TpsStatus;
  submission_id: string | null;
  has_c1_photo: boolean;
  submitted_at: string | null;
  verified_at: string | null;
}

export interface MonitoringVillageRow {
  village_id: string;
  district_id: string;
  district_name: string;
  village_name: string;
  tps_count: number;
  verified_tps_count: number;
  pending_tps_count: number;
  draft_tps_count: number;
  empty_tps_count: number;
  is_all_verified: boolean;
  is_not_started: boolean;
  tps_grid: MonitoringTpsCell[];
}

export interface MonitoringVillagesResponse {
  counts: {
    all: number;
    needs_verification: number;
    has_draft: number;
    has_empty_tps?: number;
    not_started: number;
    all_verified: number;
  };
  totals: {
    total_tps: number;
    verified_tps: number;
    pending_tps: number;
    draft_tps: number;
    empty_tps: number;
  };
  districts: Array<{ id: string; name: string }>;
  villages: MonitoringVillageRow[];
}

export interface MonitoringMatrixProps {
  data: MonitoringVillagesResponse | null;
  isLoading: boolean;
  category: MonitoringCategory;
  districtId: string;
  search: string;
  onCategoryChange: (cat: MonitoringCategory) => void;
  onDistrictChange: (districtId: string) => void;
  onSearchChange: (search: string) => void;
  onRefresh: () => void;
  onOpenSubmission?: (submissionId: string) => void;
}

const TPS_BOX_STYLE: Record<TpsStatus, string> = {
  TERVERIFIKASI:
    'border-green-300 bg-[#DCFCE7] text-[#15803D] hover:bg-green-200/80',
  MENUNGGU_VERIFIKASI:
    'border-blue-300 bg-[#DBEAFE] text-[#1D4ED8] hover:bg-blue-200/80',
  DRAFT: 'border-amber-300 bg-[#FEF3C7] text-[#B45309] hover:bg-amber-200/80',
  BELUM_DIISI: 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed',
};

export function MonitoringMatrix({
  data,
  isLoading,
  category,
  districtId,
  search,
  onCategoryChange,
  onDistrictChange,
  onSearchChange,
  onRefresh,
  onOpenSubmission,
}: MonitoringMatrixProps) {
  const [copiedEmptyList, setCopiedEmptyList] = useState(false);

  const counts = data?.counts ?? {
    all: 0,
    needs_verification: 0,
    has_draft: 0,
    has_empty_tps: 0,
    not_started: 0,
    all_verified: 0,
  };

  const emptyVillagesCount =
    counts.has_empty_tps ?? (data?.villages ?? []).filter((v) => v.empty_tps_count > 0).length;

  const totals = data?.totals ?? {
    total_tps: 0,
    verified_tps: 0,
    pending_tps: 0,
    draft_tps: 0,
    empty_tps: 0,
  };

  const categoryTabs: Array<{ id: MonitoringCategory; label: string; count: number }> = [
    { id: 'ALL', label: 'Semua Desa', count: counts.all },
    { id: 'NEEDS_VERIFICATION', label: 'Perlu Verifikasi', count: counts.needs_verification },
    { id: 'HAS_DRAFT', label: 'Masih Draft', count: counts.has_draft },
    { id: 'HAS_EMPTY_TPS', label: 'Ada TPS Kosong', count: emptyVillagesCount },
    { id: 'NOT_STARTED', label: 'Belum Masuk', count: counts.not_started },
    { id: 'ALL_VERIFIED', label: '100% Valid', count: counts.all_verified },
  ];

  async function handleCopyEmptyTpsList() {
    const rowsWithEmpty = (data?.villages ?? []).filter((v) => v.empty_tps_count > 0);
    if (rowsWithEmpty.length === 0) return;
    const lines = rowsWithEmpty.map((v) => {
      const emptyNums = v.tps_grid
        .filter((cell) => cell.status === 'BELUM_DIISI')
        .map((cell) => `TPS ${String(cell.tps_number).padStart(2, '0')}`)
        .join(', ');
      return `- Kec. ${v.district_name} • ${v.village_name} (${v.empty_tps_count} TPS): ${emptyNums}`;
    });
    const text = `Daftar TPS Belum Input (${rowsWithEmpty.length} Desa):\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedEmptyList(true);
      setTimeout(() => setCopiedEmptyList(false), 2500);
    } catch {
      // Ignore clipboard rejection in restricted contexts.
    }
  }

  return (
    <div className="space-y-4">
      {/* KPI Ringkas Seluruh TPS */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-xs font-medium text-[#475569]">Total TPS Kabupaten</p>
          <p className="mt-1 text-xl font-extrabold text-[#0F172A] tabular-nums">
            {formatNumberID(totals.total_tps)}
          </p>
        </div>
        <div className="rounded-xl border border-green-200 bg-green-50/70 p-3.5 shadow-sm">
          <p className="text-xs font-medium text-[#15803D]">TPS Terverifikasi</p>
          <p className="mt-1 text-xl font-extrabold text-[#15803D] tabular-nums">
            {formatNumberID(totals.verified_tps)}{' '}
            <span className="text-xs font-semibold">
              ({formatPercent(totals.verified_tps, totals.total_tps)})
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 shadow-sm">
          <p className="text-xs font-medium text-[#1D4ED8]">Menunggu Verifikasi</p>
          <p className="mt-1 text-xl font-extrabold text-[#1D4ED8] tabular-nums">
            {formatNumberID(totals.pending_tps)}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 shadow-sm">
          <p className="text-xs font-medium text-[#B45309]">Draft / Belum Masuk</p>
          <p className="mt-1 text-xl font-extrabold text-[#0F172A] tabular-nums">
            {formatNumberID(totals.draft_tps)} / {formatNumberID(totals.empty_tps)}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Papan Monitoring Matriks 77 Desa</CardTitle>
              <CardDescription>
                Ketuk kotak nomor TPS berwarna biru, kuning, atau hijau untuk membuka berkas
                dan bukti Form C1 langsung di workspace verifikasi.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {category === 'HAS_EMPTY_TPS' && (data?.villages ?? []).length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyEmptyTpsList()}
                >
                  {copiedEmptyList ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Daftar Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin Daftar TPS Kosong</span>
                    </>
                  )}
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw
                  className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')}
                  aria-hidden="true"
                />
                <span>Segarkan Matriks</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filter Cepat 4 Kategori */}
          <div className="flex flex-wrap gap-2">
            {categoryTabs.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onCategoryChange(tab.id)}
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                    active
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]',
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums',
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#0F172A]',
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Filter Kecamatan + Legenda */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nama desa atau kecamatan..."
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-base text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              />
            </div>
            <div className="sm:col-span-5">
              <select
                aria-label="Filter Kecamatan"
                value={districtId}
                onChange={(e) => onDistrictChange(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              >
                <option value="">Semua Kecamatan</option>
                {(data?.districts ?? []).map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    Kec. {dist.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-blue-300 bg-[#DBEAFE]" />
              Menunggu Verifikasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-amber-300 bg-[#FEF3C7]" />
              Draft Operator
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-green-300 bg-[#DCFCE7]" />
              Terverifikasi (Valid)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-slate-200 bg-slate-100" />
              Belum Diisi
            </span>
          </div>

          {/* Daftar Matriks Desa */}
          {!data && isLoading ? (
            <div className="space-y-2.5">
              <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : data && data.villages.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-[#475569]">
              Tidak ada desa yang cocok dengan filter kategori atau kata kunci saat ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {(data?.villages ?? []).map((village) => {
                const verifiedPct =
                  village.tps_count > 0
                    ? Math.round((village.verified_tps_count / village.tps_count) * 100)
                    : 0;

                return (
                  <div
                    key={village.village_id}
                    className="flex flex-col gap-3 p-3.5 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 md:w-64 md:shrink-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#0F172A]">
                          {village.village_name}
                        </p>
                        <span className="text-xs font-bold text-[#0F766E] tabular-nums">
                          {village.verified_tps_count}/{village.tps_count} Valid
                        </span>
                      </div>
                      <p className="text-xs text-[#475569]">Kec. {village.district_name}</p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#15803D] transition-all"
                          style={{ width: `${verifiedPct}%` }}
                        />
                      </div>
                      {village.empty_tps_count > 0 && (
                        <p className="mt-1.5 text-[11px] font-medium text-[#B91C1C]">
                          Belum input ({village.empty_tps_count}):{' '}
                          {village.tps_grid
                            .filter((cell) => cell.status === 'BELUM_DIISI')
                            .map((cell) => `TPS ${String(cell.tps_number).padStart(2, '0')}`)
                            .join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-1 flex-wrap gap-1.5">
                      {village.tps_grid.map((cell) => {
                        const clickable = Boolean(cell.submission_id && onOpenSubmission);
                        return (
                          <button
                            key={cell.tps_number}
                            type="button"
                            disabled={!clickable}
                            onClick={() =>
                              cell.submission_id && onOpenSubmission?.(cell.submission_id)
                            }
                            title={`TPS ${cell.tps_number} — ${cell.status}${clickable ? ' (Klik untuk cek)' : ''}`}
                            className={cn(
                              'inline-flex min-h-[36px] min-w-[40px] items-center justify-center rounded-lg border px-2 text-xs font-bold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]',
                              TPS_BOX_STYLE[cell.status],
                            )}
                          >
                            {cell.tps_number}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
