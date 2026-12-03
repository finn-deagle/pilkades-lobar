'use client';

import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastBannerProps {
  variant?: ToastVariant;
  title: string;
  message?: string;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-green-200 bg-[#DCFCE7] text-[#15803D]',
  error: 'border-red-200 bg-[#FEE2E2] text-[#B91C1C]',
  info: 'border-blue-200 bg-[#DBEAFE] text-[#1D4ED8]',
  warning: 'border-amber-200 bg-[#FEF3C7] text-[#B45309]',
};

export function ToastBanner({
  variant = 'info',
  title,
  message,
  action,
  onDismiss,
  className,
}: ToastBannerProps) {
  const Icon =
    variant === 'success' ? CheckCircle2 : variant === 'error' || variant === 'warning' ? AlertCircle : Info;

  return (
    <div
      role="status"
      className={cn(
        'flex items-start justify-between gap-3 rounded-xl border px-4 py-3 shadow-sm',
        variantStyles[variant],
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-semibold">{title}</p>
          {message && <p className="mt-0.5 text-xs opacity-90">{message}</p>}
          {action && <div className="mt-2">{action}</div>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg hover:bg-black/5"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
