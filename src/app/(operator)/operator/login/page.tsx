'use client';

import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CalendarClock, KeyRound, Link2, Lock, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { OperatorAuthMode, ScheduleStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatShortDateID } from '@/shared/utils/formatters';

interface SessionSnapshot {
  admin: { id: string; full_name: string; role: string } | null;
  operator: { id: string; full_name: string; village_id: string | null } | null;
  operator_auth_mode: OperatorAuthMode;
  schedule_status: ScheduleStatus;
}

type ActiveTab = 'PIN' | 'PASSWORD' | 'MAGIC_LINK';

function OperatorLoginContent() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get('token')?.trim() ?? '';

  const [sessionInfo, setSessionInfo] = useState<SessionSnapshot | null>(null);
  const [selectedTab, setSelectedTab] = useState<ActiveTab>('PIN');
  const [operatorCode, setOperatorCode] = useState('');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [magicToken, setMagicToken] = useState(urlToken);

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

        if (snapshot.operator) {
          window.location.replace('/operator');
          return;
        }

        setSessionInfo(snapshot);

        const mode = snapshot.operator_auth_mode;
        if (mode === 'PASSWORD') {
          setSelectedTab('PASSWORD');
        } else if (mode === 'MAGIC_LINK') {
          setSelectedTab('MAGIC_LINK');
        } else if (mode === 'ALL' && urlToken) {
          setSelectedTab('MAGIC_LINK');
        } else {
          setSelectedTab('PIN');
        }

        const allowsMagicLink = mode === 'MAGIC_LINK' || mode === 'ALL';
        if (urlToken && allowsMagicLink && !autoAttemptedRef.current) {
          autoAttemptedRef.current = true;
          setIsSubmitting(true);
          try {
            await apiClient.post('/api/v1/auth/operator/login', {
              mode: 'MAGIC_LINK',
              token: urlToken,
            });
            if (active) {
              const check = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
              if (!active) return;
              if (!check.operator) {
                setErrorMessage(
                  'Browser HP Anda memblokir cookie sesi login. Gunakan Google Chrome atau Safari reguler, aktifkan cookie, lalu minta Admin klik Cabut Sesi sebelum mencoba lagi.',
                );
                return;
              }
              window.location.replace('/operator');
              return;
            }
          } catch (err) {
            if (active) {
              setErrorMessage(
                err instanceof ApiClientError
                  ? err.message
                  : 'Tautan akses tidak valid atau sudah dicabut oleh Admin.',
              );
            }
          } finally {
            if (active) setIsSubmitting(false);
          }
        }
      } catch {
        if (active) {
          setErrorMessage('Gagal memuat status sistem. Silakan muat ulang halaman.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void initPortal();
    return () => {
      active = false;
    };
  }, [urlToken]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const mode = sessionInfo?.operator_auth_mode ?? 'PIN';
    const effectiveTab: ActiveTab =
      mode === 'ALL' ? selectedTab : (mode as ActiveTab);

    let payload:
      | { mode: 'PIN'; operator_code: string; pin: string }
      | { mode: 'PASSWORD'; username: string; password: string }
      | { mode: 'MAGIC_LINK'; token: string };

    if (effectiveTab === 'PIN') {
      if (!operatorCode.trim() || !/^\d{6}$/.test(pin.trim())) {
        setErrorMessage('Masukkan Kode Operator dan tepat 6 digit PIN angka.');
        return;
      }
      payload = {
        mode: 'PIN',
        operator_code: operatorCode.trim().toUpperCase(),
        pin: pin.trim(),
      };
    } else if (effectiveTab === 'PASSWORD') {
      if (username.trim().length < 3 || password.length < 6) {
        setErrorMessage('Masukkan Username (min. 3 karakter) dan Password (min. 6 karakter).');
        return;
      }
      payload = {
        mode: 'PASSWORD',
        username: username.trim().toLowerCase(),
        password,
      };
    } else {
      if (magicToken.trim().length < 16) {
        setErrorMessage('Token akses khusus minimal 16 karakter.');
        return;
      }
      payload = {
        mode: 'MAGIC_LINK',
        token: magicToken.trim(),
      };
    }

    setIsSubmitting(true);
    try {
      await apiClient.post('/api/v1/auth/operator/login', payload);
      const check = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
      if (!check.operator) {
        setErrorMessage(
          'Browser HP Anda memblokir cookie sesi login. Gunakan Google Chrome atau Safari reguler, aktifkan cookie, lalu minta Admin klik Cabut Sesi sebelum mencoba lagi.',
        );
        return;
      }
      window.location.replace('/operator');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Gagal terhubung ke server. Periksa koneksi internet Anda.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const activeMode = sessionInfo?.operator_auth_mode ?? 'PIN';
  const displayedTab: ActiveTab = activeMode === 'ALL' ? selectedTab : (activeMode as ActiveTab);
  const schedule = sessionInfo?.schedule_status;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-6">
      <div className="mb-4 flex items-center justify-between text-sm">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Rekap
        </Link>
        <Link
          href="/admin/login"
          className="inline-flex min-h-[40px] items-center font-medium text-[#475569] hover:text-[#0F172A]"
        >
          Admin
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Portal Operator TPS / Desa</CardTitle>
              <CardDescription>Input perolehan suara &amp; unggah bukti Form C1</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {schedule && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                  <CalendarClock className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  Jadwal: {formatShortDateID(schedule.election_date)} • Mulai{' '}
                  {schedule.election_start_time} WITA
                </span>
                <Badge variant={schedule.is_open ? 'valid' : 'locked'}>
                  {schedule.is_open ? 'INPUT SEDANG DIBUKA' : 'INPUT TERKUNCI'}
                </Badge>
              </div>
              {!schedule.is_open && schedule.reason && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-[#B91C1C]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{schedule.reason}</span>
                </p>
              )}
            </div>
          )}

          {errorMessage && (
            <ToastBanner
              variant="error"
              title="Gagal Masuk"
              message={errorMessage}
              onDismiss={() => setErrorMessage(null)}
            />
          )}

          {isLoading ? (
            <div className="space-y-3 py-2">
              <div className="h-11 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-11 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-12 animate-pulse rounded-lg bg-slate-200" />
            </div>
          ) : (
            <>
              {activeMode === 'ALL' && (
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      { id: 'PIN', label: 'Kode PIN' },
                      { id: 'PASSWORD', label: 'Password' },
                      { id: 'MAGIC_LINK', label: 'Token Link' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSelectedTab(tab.id);
                        setErrorMessage(null);
                      }}
                      className={cn(
                        'min-h-[40px] rounded-lg px-2 text-xs font-semibold transition',
                        displayedTab === tab.id
                          ? 'bg-white text-[#0F766E] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F172A]',
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {displayedTab === 'PIN' && (
                  <>
                    <Input
                      label="Kode Operator"
                      name="operator_code"
                      placeholder="Contoh: OP-DEMO-01"
                      autoCapitalize="characters"
                      value={operatorCode}
                      onChange={(e) => setOperatorCode(e.target.value.toUpperCase())}
                      required
                    />
                    <Input
                      label="PIN Akses (6 Digit)"
                      type="password"
                      name="pin"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      placeholder="••••••"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      helperText="Gunakan Kode & PIN 6 digit yang diberikan oleh Admin."
                      required
                    />
                  </>
                )}

                {displayedTab === 'PASSWORD' && (
                  <>
                    <Input
                      label="Username Operator"
                      name="username"
                      autoComplete="username"
                      placeholder="Contoh: operator.demo"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                    <Input
                      label="Kata Sandi"
                      type="password"
                      name="password"
                      autoComplete="current-password"
                      placeholder="Masukkan kata sandi"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </>
                )}

                {displayedTab === 'MAGIC_LINK' && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-3 text-xs text-[#0F766E]">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                        Mode Link Khusus Ber-Token
                      </p>
                      <p className="mt-1 text-[#475569]">
                        Buka tautan resmi yang dibagikan Admin desa, atau tempel kode tokennya di
                        bawah ini.
                      </p>
                    </div>
                    <Input
                      label="Token Akses Khusus"
                      name="token"
                      placeholder="Tempel token akses dari Admin..."
                      value={magicToken}
                      onChange={(e) => setMagicToken(e.target.value)}
                      required
                    />
                  </div>
                )}

                <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  Masuk ke Form Input
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default function OperatorLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        </main>
      }
    >
      <OperatorLoginContent />
    </Suspense>
  );
}
