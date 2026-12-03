'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ToastBanner } from '@/components/ui/Toast';
import type { OperatorAuthMode, ScheduleStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';

interface SessionSnapshot {
  admin: { id: string; full_name: string; role: string } | null;
  operator: { id: string; full_name: string; village_id: string | null } | null;
  operator_auth_mode: OperatorAuthMode;
  schedule_status: ScheduleStatus;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const session = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
        if (active && session.admin) {
          router.replace('/admin');
          return;
        }
      } catch {
        // Abaikan jika gagal memuat sesi awal
      } finally {
        if (active) setIsCheckingSession(false);
      }
    }
    void checkSession();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || password.length < 6) {
      setErrorMessage('Masukkan email Admin dan kata sandi minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.post('/api/v1/auth/admin/login', {
        email: email.trim(),
        password,
      });
      router.replace('/admin');
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Gagal menghubungi server. Periksa koneksi Anda.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <div className="mb-4 flex items-center justify-between text-sm">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Rekap
        </Link>
        <Link
          href="/operator/login"
          className="inline-flex min-h-[40px] items-center font-medium text-[#0F766E] hover:underline"
        >
          Portal Operator
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Login Admin Pilkades</CardTitle>
              <CardDescription>
                Panel verifikasi Form C1, master data, dan pengaturan jadwal
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {errorMessage && (
            <ToastBanner
              variant="error"
              title="Login Gagal"
              message={errorMessage}
              onDismiss={() => setErrorMessage(null)}
              className="mb-4"
            />
          )}

          {isCheckingSession ? (
            <div className="space-y-3 py-4">
              <div className="h-11 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-11 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-11 animate-pulse rounded-lg bg-slate-200" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Admin"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="admin@lombokbarat.go.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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

              <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
                Masuk ke Dasbor Admin
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
