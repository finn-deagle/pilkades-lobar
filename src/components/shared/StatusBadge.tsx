import { CheckCircle2, CircleDashed, Clock, FileEdit } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import type { TpsStatus } from '@/shared/types/api';

export interface StatusBadgeProps {
  status: TpsStatus;
  compact?: boolean;
  className?: string;
}

const STATUS_META: Record<
  TpsStatus,
  { variant: BadgeVariant; label: string; compactLabel: string }
> = {
  TERVERIFIKASI: {
    variant: 'valid',
    label: 'Terverifikasi (Valid)',
    compactLabel: 'Valid',
  },
  MENUNGGU_VERIFIKASI: {
    variant: 'pending',
    label: 'Menunggu Verifikasi',
    compactLabel: 'Menunggu',
  },
  DRAFT: {
    variant: 'draft',
    label: 'Draft (Bisa Diubah)',
    compactLabel: 'Draft',
  },
  BELUM_DIISI: {
    variant: 'neutral',
    label: 'Belum Diisi',
    compactLabel: 'Kosong',
  },
};

export function StatusBadge({ status, compact = false, className }: StatusBadgeProps) {
  const meta = STATUS_META[status];

  const Icon =
    status === 'TERVERIFIKASI'
      ? CheckCircle2
      : status === 'MENUNGGU_VERIFIKASI'
        ? Clock
        : status === 'DRAFT'
          ? FileEdit
          : CircleDashed;

  return (
    <Badge variant={meta.variant} className={className}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.compactLabel : meta.label}</span>
    </Badge>
  );
}
