'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  LayoutGrid,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import type { PublicLeadingCandidate } from '@/modules/recap/recap.service';
import { formatNumberID } from '@/shared/utils/formatters';

export interface CloseRaceVillageItem {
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
  data_status: 'VALID' | 'SEMENTARA';
  leading_candidate: PublicLeadingCandidate;
  runner_up_candidate: PublicLeadingCandidate;
  vote_margin: number;
  is_tie: boolean;
}

export interface CloseRacesResponse {
  summary: {
    default_threshold: number;
    close_total: number;
    close_valid: number;
    close_provisional: number;
    tied_total: number;
    monitored_total: number;
  };
  districts: Array<{ id: string; name: string }>;
  villages: CloseRaceVillageItem[];
}

export interface CloseRaceTableProps {
  data: CloseRacesResponse | null;
  isLoading: boolean;
  onRefresh: () => void;
  onInspectInMonitoring: (villageName: string, districtId: string) => void;
  onOpenVillageDetail?: (villageId: string) => void;
}

type MarginStatusFilter = 'ALL' | 'VALID' | 'SEMENTARA';

export function CloseRaceTable({
  data,
  isLoading,
  onRefresh,
  onInspectInMonitoring,
  onOpenVillageDetail,
}: CloseRaceTableProps) {
  const [maxMargin, setMaxMargin] = useState<number>(10);
  const [statusFilter, setStatusFilter] = useState<MarginStatusFilter>('ALL');
  const [districtId, setDistrictId] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  const summary = data?.summary ?? {
    default_threshold: 10,
    close_total: 0,
    close_valid: 0,
    close_provisional: 0,
    tied_total: 0,
    monitored_total: 0,
  };

  const filteredVillages = useMemo(() => {
    const items = data?.villages ?? [];
    const q = search.trim().toLowerCase();

    return items.filter((item) => {
      if (maxMargin >= 0 && item.vote_margin > maxMargin) return false;
      if (statusFilter !== 'ALL' && item.data_status !== statusFilter) return false;
      if (districtId && item.district_id !== districtId) return false;
      if (!q) return true;
      return (
        item.village_name.toLowerCase().includes(q) ||
        item.district_name.toLowerCase().includes(q) ||
        item.leading_candidate.full_name.toLowerCase().includes(q) ||
        item.runner_up_candidate.full_name.toLowerCase().includes(q)
      );
    });
  }, [data, maxMargin, statusFilter, districtId, search]);

  const getScore = (item: CloseRaceVillageItem, candidate: PublicLeadingCandidate) =>
    item.data_status === 'VALID' ? candidate.verified_votes : candidate.total_votes;

  return (
    <div className="space-y-4">
      {/* KPI Ringkas Pemantauan Potensi Gugatan */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="border-red-200 bg-red-50/40">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-[#B91C1C]">Selisih ≤ 10 Suara</p>
            <p className="mt-1 text-2xl font-extrabold text-[#B91C1C] tabular-nums">
              {summary.close_total}
            </p>
            <p className="mt-0.5 text-[11px] text-[#B91C1C]/80">Desa rawan potensi gugatan</p>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-white">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-[#0F172A]">Sudah Valid 100% (≤ 10)</p>
            <p className="mt-1 text-2xl font-extrabold text-[#B91C1C] tabular-nums">
              {summary.close_valid}
            </p>
            <p className="mt-0.5 text-[11px] text-[#475569]">Prioritas audit &amp; laporan</p>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/40">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-[#B45309]">Masih Sementara (≤ 10)</p>
            <p className="mt-1 text-2xl font-extrabold text-[#B45309] tabular-nums">
              {summary.close_provisional}
            </p>
            <p className="mt-0.5 text-[11px] text-[#B45309]/80">Cek ulang C1 selama proses</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-[#475569]">Imbang / Seri (0 Suara)</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {summary.tied_total}
            </p>
            <p className="mt-0.5 text-[11px] text-[#475569]">Dari {summary.monitored_total} desa bermargin</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Daftar Desa Selisih Tipis */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                <span>Daftar Desa Selisih Suara Tipis (Potensi Gugatan)</span>
              </CardTitle>
              <CardDescription>
                Diurutkan dari selisih suara paling tipis (#1 vs #2). Desa yang belum memiliki
                perolehan suara masuk otomatis dikecualikan.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isLoading}
              onClick={onRefresh}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Segarkan</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari desa, kecamatan, atau calon..."
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              />
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter Kecamatan Selisih Tipis"
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              >
                <option value="">Semua Kecamatan ({data?.districts.length ?? 0})</option>
                {(data?.districts ?? []).map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    Kec. {dist.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Batas Selisih Suara"
                value={String(maxMargin)}
                onChange={(e) => setMaxMargin(Number(e.target.value))}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
              >
                <option value="10">Selisih ≤ 10 Suara (Potensi Gugatan)</option>
                <option value="0">Hanya Imbang / Seri (0 Suara)</option>
                <option value="20">Selisih ≤ 20 Suara</option>
                <option value="-1">Tampilkan Semua Desa Bermargin</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'ALL', label: 'Semua Status' },
                { id: 'VALID', label: 'Valid 100%' },
                { id: 'SEMENTARA', label: 'Masih Sementara' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={
                  statusFilter === pill.id
                    ? 'min-h-[36px] rounded-lg border border-[#0F766E] bg-[#0F766E] px-3 text-xs font-semibold text-white'
                    : 'min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#475569] hover:bg-slate-50'
                }
              >
                {pill.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : filteredVillages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-[#475569]">
              {maxMargin === 10
                ? 'Saat ini tidak ada desa dengan selisih suara ≤ 10.'
                : 'Tidak ada desa yang cocok dengan filter selisih yang dipilih.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredVillages.map((item) => {
                const score1 = getScore(item, item.leading_candidate);
                const score2 = getScore(item, item.runner_up_candidate);
                const isDanger = item.vote_margin <= 10;

                return (
                  <div
                    key={item.village_id}
                    className={
                      item.vote_margin === 0
                        ? 'rounded-xl border border-red-300 bg-red-50/50 p-4'
                        : isDanger && item.data_status === 'VALID'
                          ? 'rounded-xl border border-red-200 bg-red-50/30 p-4'
                          : isDanger
                            ? 'rounded-xl border border-amber-200 bg-amber-50/40 p-4'
                            : 'rounded-xl border border-slate-200 bg-white p-4'
                    }
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-[#0F172A]">
                            Desa {item.village_name}
                          </span>
                          <span className="text-xs font-medium text-[#475569]">
                            Kec. {item.district_name} ({item.verified_tps_count}/{item.tps_count} TPS Valid)
                          </span>
                          {item.data_status === 'VALID' ? (
                            <Badge variant="valid">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              <span>VALID 100%</span>
                            </Badge>
                          ) : (
                            <Badge variant="draft">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              <span>SEMENTARA</span>
                            </Badge>
                          )}
                          <Badge
                            variant={
                              item.vote_margin === 0 || (isDanger && item.data_status === 'VALID')
                                ? 'locked'
                                : isDanger
                                  ? 'draft'
                                  : 'neutral'
                            }
                          >
                            {item.vote_margin === 0
                              ? 'IMBANG (0 Suara)'
                              : `Selisih +${formatNumberID(item.vote_margin)} suara`}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs sm:text-sm tabular-nums">
                          <span>
                            <strong className="text-[#15803D]">#1:</strong> No.{' '}
                            {item.leading_candidate.ballot_number} — {item.leading_candidate.full_name}{' '}
                            <strong className="text-[#0F172A]">({formatNumberID(score1)})</strong>
                          </span>
                          <span>
                            <strong className="text-[#475569]">#2:</strong> No.{' '}
                            {item.runner_up_candidate.ballot_number} —{' '}
                            {item.runner_up_candidate.full_name}{' '}
                            <strong className="text-[#0F172A]">({formatNumberID(score2)})</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            onInspectInMonitoring(item.village_name, item.district_id)
                          }
                        >
                          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Cek TPS &amp; C1</span>
                        </Button>
                        {onOpenVillageDetail ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenVillageDetail(item.village_id)}
                          >
                            <span>Detail Rekap</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        ) : (
                          <Link
                            href={`/desa/${item.village_id}`}
                            target="_blank"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-[#0F766E] hover:bg-teal-50/50"
                          >
                            <span>Detail Rekap</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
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
