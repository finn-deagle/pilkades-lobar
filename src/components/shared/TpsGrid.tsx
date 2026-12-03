'use client';

import { Camera, Check } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { cn } from '@/lib/utils';
import type { TpsStatus } from '@/shared/types/api';

export interface TpsGridItem {
  tps_number: number;
  status: TpsStatus;
  submission_id?: string | null;
  has_c1_photo?: boolean;
}

export interface TpsGridProps {
  items: TpsGridItem[];
  selectedTps?: number | null;
  onSelect?: (tpsNumber: number) => void;
  compact?: boolean;
  className?: string;
}

const TILE_SURFACE: Record<TpsStatus, string> = {
  TERVERIFIKASI: 'border-green-300 bg-green-50/75 hover:bg-green-100/70',
  MENUNGGU_VERIFIKASI: 'border-blue-300 bg-blue-50/75 hover:bg-blue-100/70',
  DRAFT: 'border-amber-300 bg-amber-50/75 hover:bg-amber-100/70',
  BELUM_DIISI: 'border-slate-200 bg-white hover:border-[#0F766E]/60 hover:bg-slate-50',
};

const COMPACT_TILE_SURFACE: Record<TpsStatus, string> = {
  TERVERIFIKASI: 'border-green-300 bg-[#DCFCE7] text-[#15803D] hover:bg-green-200/70',
  MENUNGGU_VERIFIKASI: 'border-blue-300 bg-[#DBEAFE] text-[#1D4ED8] hover:bg-blue-200/70',
  DRAFT: 'border-amber-300 bg-[#FEF3C7] text-[#B45309] hover:bg-amber-200/70',
  BELUM_DIISI: 'border-slate-200 bg-slate-100 text-[#475569] hover:bg-slate-200/70',
};

export function TpsGrid({
  items,
  selectedTps = null,
  onSelect,
  compact = false,
  className,
}: TpsGridProps) {
  if (compact) {
    return (
      <div className={cn('flex flex-wrap gap-1.5', className)}>
        {items.map((item) => {
          const isSelected = selectedTps === item.tps_number;
          return (
            <button
              key={item.tps_number}
              type="button"
              onClick={() => onSelect?.(item.tps_number)}
              disabled={!onSelect}
              title={`TPS ${item.tps_number} (${item.status})`}
              className={cn(
                'inline-flex min-h-[36px] min-w-[44px] items-center justify-center rounded-lg border px-2 text-xs font-bold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:cursor-default',
                COMPACT_TILE_SURFACE[item.status],
                isSelected && 'ring-2 ring-[#0F766E] ring-offset-1',
              )}
            >
              {item.tps_number}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5', className)}>
      {items.map((item) => {
        const isSelected = selectedTps === item.tps_number;
        return (
          <button
            key={item.tps_number}
            type="button"
            onClick={() => onSelect?.(item.tps_number)}
            disabled={!onSelect}
            className={cn(
              'relative flex min-h-[76px] flex-col items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:cursor-default',
              TILE_SURFACE[item.status],
              isSelected && 'ring-2 ring-[#0F766E] ring-offset-2',
            )}
          >
            <div className="flex w-full items-center justify-between gap-1">
              <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                TPS {item.tps_number}
              </span>
              {item.has_c1_photo && (
                <span
                  title="Foto Form C1 sudah diunggah"
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-teal-100 text-[#0F766E]"
                >
                  {item.status === 'TERVERIFIKASI' ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Camera className="h-3 w-3" aria-hidden="true" />
                  )}
                </span>
              )}
            </div>
            <StatusBadge status={item.status} compact className="px-2 py-0.5 text-[11px]" />
          </button>
        );
      })}
    </div>
  );
}
