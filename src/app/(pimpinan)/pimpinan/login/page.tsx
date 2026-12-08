'use client';

import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CalendarClock, Link2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ToastBanner } from '@/components/ui/Toast';
import type { ScheduleStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatShortDateID } from '@/shared/utils/formatters';

interface SessionSnapshot {
  admin: { id: string; full_name: string; role: string } | null;
  operator: { id: string; full_name: string; village_id: string | null } | null;
  leader: { role: 'LEADER' } | null;
  is_public_recap_enabled: boolean;
  schedule_status: ScheduleStatus;
}

function extractTokenInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  try {
    const parsedUrl = new URL(trimmed);
    const paramToken = parsedUrl.searchParams.get('token')?.trim();
    if (paramToken) return paramToken;
  } catch {
    // Not a full URL; treat as raw token string.
  }

  return trimmed;
}

function LeaderLoginContent() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get('token')?.trim() ?? '';

  const [sessionInfo, setSessionInfo] = useState<SessionSnapshot | null>(null);
  const [tokenInput, setTokenInput] = useState(urlToken);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const autoAttemptedRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function initPortal() {
      try {
        const snapshot = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
        if (!active) return;

        if (snapshot.leader) {
          window.location.replace('/pimpinan');
          return;
        }

        setSessionInfo(snapshot);

        if (urlToken && !autoAttemptedRef.current) {
          autoAttemptedRef.current = true;
          setIsSubmitting(true);
          try {
            await apiClient.post('/api/v1/auth/leader/login', { token: urlToken });
            if (!active) return;

            const check = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
            if (!active) return;

            if (!check.leader) {
              setErrorMessage(
                'Browser Anda memblokir cookie sesi login. Gunakan Google Chrome atau Safari reguler dan pastikan cookie aktif sebelum membuka tautan lagi.',
              );
              return;
            }

            window.location.replace('/pimpinan');
            return;
          } catch (err) {
            if (active) {
              setErrorMessage(
                err instanceof ApiClientError
                  ? err.message
                  : 'Tautan akses pimpinan tidak valid atau telah dirotasi oleh Admin.',
              );
            }
          } finally {
            if (active) setIsSubmitting(false);
          }
        }
      } catch (err) {
        if (active) {
          setErrorMessage(
            err instanceof ApiClientError
              ? err.message
              : 'Gagal memeriksa status sesi portal pimpinan.',
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    initPortal();
    return () => {
      active = false;
    };
  }, [urlToken]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const extracted = extractTokenInput(tokenInput);
    if (!extracted) {
      setErrorMessage('Tempelkan tautan atau token akses pimpinan terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.post('/api/v1/auth/leader/login', { token: extracted });
      const check = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
      if (!check.leader) {
        setErrorMessage(
          'Browser Anda memblokir cookie sesi login. Gunakan Google Chrome atau Safari reguler dan aktifkan cookie.',
        );
        return;
      }
      window.location.replace('/pimpinan');
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : 'Token akses pimpinan tidak valid atau sudah dirotasi.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] hover:text-[#1E3A8A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Halaman Publik
          </Link>
          <Badge variant="pending">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Portal Pimpinan
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
              <Link2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Masuk Portal Monitoring Pimpinan</CardTitle>
            <CardDescription>
              Akses pemantauan rekapitulasi 77 desa, progres TPS, dan selisih suara tipis secara
              real-time (hanya-baca, tanpa dokumen C1).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sessionInfo && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
                  Jadwal:{' '}
                  {sessionInfo.schedule_status.election_date
                    ? formatShortDateID(sessionInfo.schedule_status.election_date)
                    : 'Belum ditetapkan'}
                </span>
                <Badge variant={sessionInfo.schedule_status.is_open ? 'valid' : 'neutral'}>
                  {sessionInfo.schedule_status.is_open ? 'Masa Pelaksanaan Aktif' : 'Non-Aktif'}
                </Badge>
              </div>
            )}

            {errorMessage && (
              <ToastBanner
                variant="error"
                title="Akses Ditolak"
                message={errorMessage}
                onDismiss={() => setErrorMessage(null)}
              />
            )}

            {isLoading || (isSubmitting && Boolean(urlToken) && !errorMessage) ? (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-center text-sm text-[#1E3A8A]">
                Memverifikasi tautan akses pimpinan...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Tautan atau Token Akses Pimpinan"
                  name="token"
                  placeholder="Tempelkan link lengkap atau kode token dari Admin..."
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  autoComplete="off"
                />
                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                  Masuk ke Portal Pimpinan
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[#475569]">
          Jika tautan sudah tidak berlaku, hubungi Admin Kabupaten untuk menerbitkan link pimpinan
          yang baru melalui Pengaturan Sistem.
        </p>
      </div>
    </div>
  );
}

export default function LeaderLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 text-sm text-[#475569]">
          Memuat portal masuk pimpinan...
        </div>
      }
    >
      <LeaderLoginContent />
    </Suspense>
  );
}
