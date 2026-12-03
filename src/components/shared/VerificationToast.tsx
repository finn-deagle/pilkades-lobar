'use client';

import { BellRing, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatDateWita } from '@/shared/utils/formatters';

export interface IncomingVerificationNotice {
  id: string;
  submissionId: string;
  villageName: string;
  districtName: string;
  tpsNumber: number;
  operatorName: string;
  submittedAt: string | null;
}

export interface VerificationToastProps {
  notice: IncomingVerificationNotice | null;
  onOpen: (submissionId: string) => void;
  onDismiss: () => void;
}

export function playVerificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.17);
    });

    setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 600);
  } catch {
    // Abaikan jika browser memblokir Web Audio autoplay
  }
}

export function VerificationToast({ notice, onOpen, onDismiss }: VerificationToastProps) {
  if (!notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-teal-200 bg-white p-4 shadow-xl ring-1 ring-slate-900/5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[#0F766E]">
            <BellRing className="h-4 w-4 animate-pulse" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F766E]">
              Pengajuan TPS Baru Masuk
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
              Desa {notice.villageName} — TPS {notice.tpsNumber}
            </p>
            <p className="text-xs text-[#475569]">
              Kec. {notice.districtName} • {notice.operatorName}
            </p>
            {notice.submittedAt && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                {formatDateWita(notice.submittedAt)}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi TPS masuk"
          className="inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <Button type="button" size="sm" variant="outline" onClick={onDismiss}>
          Tutup
        </Button>
        <Button type="button" size="sm" onClick={() => onOpen(notice.submissionId)}>
          <span>Buka Sekarang</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
