'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatNumberID } from '@/shared/utils/formatters';

export interface CandidateChartItem {
  candidate_id: string;
  ballot_number: number;
  full_name: string;
  verified_votes: number;
  provisional_votes: number;
  total_votes: number;
}

export interface CandidateRecapChartProps {
  candidates: CandidateChartItem[];
  mode?: 'compare' | 'total' | 'verified' | 'provisional';
}

export function CandidateRecapChart({
  candidates,
  mode = 'compare',
}: CandidateRecapChartProps) {
  const hasAnyVotes = candidates.some(
    (c) => c.total_votes > 0 || c.verified_votes > 0 || c.provisional_votes > 0,
  );

  if (!hasAnyVotes) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-[#475569]">
        Belum ada data suara masuk untuk ditampilkan pada grafik.
      </div>
    );
  }

  const data = candidates.map((c) => ({
    label: `No. ${c.ballot_number}`,
    fullName: c.full_name,
    valid: c.verified_votes,
    sementara: c.provisional_votes,
    total: c.total_votes,
  }));

  const showVerified = mode === 'compare' || mode === 'verified';
  const showProvisional = mode === 'compare' || mode === 'provisional';
  const showTotal = mode === 'compare' || mode === 'total';

  return (
    <div className="h-[280px] w-full min-w-0 sm:h-[320px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#0F172A', fontWeight: 600 }}
            axisLine={{ stroke: '#CBD5E1' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(val: number) => formatNumberID(val)}
            tick={{ fontSize: 11, fill: '#475569' }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            formatter={(value) => formatNumberID(Number(value ?? 0))}
            labelFormatter={(_label, payload) => {
              const first = payload?.[0]?.payload as { fullName?: string; label?: string } | undefined;
              return first ? `${first.label} — ${first.fullName}` : '';
            }}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          {showVerified && (
            <Bar
              dataKey="valid"
              name="Suara Valid (Terverifikasi)"
              fill="#15803D"
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
          )}
          {showProvisional && (
            <Bar
              dataKey="sementara"
              name="Suara Sementara (Draft & Menunggu)"
              fill="#D97706"
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
          )}
          {showTotal && (
            <Bar
              dataKey="total"
              name="Total Suara (Valid + Sementara)"
              fill="#0F766E"
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface DistrictChartItem {
  district_name: string;
  valid_villages: number;
  provisional_villages: number;
  empty_villages: number;
}

export interface DistrictProgressChartProps {
  items: DistrictChartItem[];
}

export function DistrictProgressChart({ items }: DistrictProgressChartProps) {
  if (items.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center text-sm text-[#475569]">
        Belum ada data kecamatan untuk ditampilkan pada grafik.
      </div>
    );
  }

  return (
    <div className="h-[320px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={items} margin={{ top: 12, right: 12, left: 0, bottom: 28 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="district_name"
            angle={-25}
            textAnchor="end"
            interval={0}
            height={56}
            tick={{ fontSize: 11, fill: '#0F172A' }}
            axisLine={{ stroke: '#CBD5E1' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#475569' }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip
            formatter={(value) => `${formatNumberID(Number(value ?? 0))} Desa`}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar
            dataKey="valid_villages"
            stackId="a"
            name="Desa Valid 100%"
            fill="#15803D"
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="provisional_villages"
            stackId="a"
            name="Desa Sementara"
            fill="#F59E0B"
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="empty_villages"
            stackId="a"
            name="Belum Ada Data"
            fill="#CBD5E1"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
