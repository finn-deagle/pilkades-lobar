import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'valid' | 'pending' | 'draft' | 'locked' | 'neutral';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeClasses: Record<BadgeVariant, string> = {
  valid: 'bg-[#DCFCE7] text-[#15803D] border-green-200',
  pending: 'bg-[#DBEAFE] text-[#1D4ED8] border-blue-200',
  draft: 'bg-[#FEF3C7] text-[#B45309] border-amber-200',
  locked: 'bg-[#FEE2E2] text-[#B91C1C] border-red-200',
  neutral: 'bg-slate-100 text-[#475569] border-slate-200',
};

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5',
        badgeClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
