'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarClock,
  Check,
  Copy,
  Eye,
  EyeOff,
  Link2,
  Lock,
  LockOpen,
  RefreshCw,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { AdminNav } from '@/components/shared/AdminNav';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { PublicSystemSettings } from '@/modules/settings/settings.repository';
import type { OperatorAuthMode, ScheduleStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatShortDateID } from '@/shared/utils/formatters';

interface SettingsPayload {
  settings: PublicSystemSettings;
  schedule_status: ScheduleStatus;
}

interface RotateLeaderLinkResponse extends SettingsPayload {
  one_time_leader_token: string;
}

const AUTH_MODE_OPTIONS: ReadonlyArray<{
  value: OperatorAuthMode;
  title: string;
  desc: string;
}> = [
  {
    value: 'PIN',
    title: 'Kode Operator + PIN (6 Digit)',
    desc: 'Paling praktis di layar HP tanpa perlu mengetik email/password panjang.',
  },
  {
    value: 'PASSWORD',
    title: 'Username & Password',
    desc: 'Login standar dengan username unik dan kata sandi per operator.',
  },
  {
    value: 'MAGIC_LINK',
    title: 'Link Khusus Ber-Token (Magic URL)',
    desc: 'Operator cukup membuka tautan unik dari Admin (mirip Google Form ber-token aman).',
  },
  {
    value: 'ALL',
    title: 'Izinkan Ketiganya (Fleksibel)',
    desc: 'Operator dapat masuk memakai salah satu dari PIN, Password, atau Link Khusus.',
  },
];

export default function AdminSettingsPage() {
  const router = useRouter();
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [electionDate, setElectionDate] = useState('');
  const [electionStartTime, setElectionStartTime] = useState('14:00');
  const [authMode, setAuthMode] = useState<OperatorAuthMode>('PIN');

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingLock, setIsTogglingLock] = useState(false);
  const [isTogglingPublic, setIsTogglingPublic] = useState(false);
  const [isRotatingLeaderLink, setIsRotatingLeaderLink] = useState(false);
  const [oneTimeLeaderUrl, setOneTimeLeaderUrl] = useState<string | null>(null);
  const [copiedLeaderUrl, setCopiedLeaderUrl] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [closeReason, setCloseReason] = useState('');

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      try {
        const payload = await apiClient.get<SettingsPayload>('/api/v1/admin/settings');
        if (!active) return;
        setData(payload);
        setElectionDate(payload.settings.election_date ?? payload.schedule_status.today_wita);
        setElectionStartTime(payload.settings.election_start_time ?? '14:00');
        setAuthMode(payload.settings.operator_auth_mode);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          router.replace('/admin/login');
          return;
        }
        setFeedback({
          variant: 'error',
          title: 'Gagal Memuat Pengaturan',
          message: err instanceof ApiClientError ? err.message : 'Tidak dapat terhubung ke server.',
        });
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSaveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setIsSaving(true);

    try {
      const updated = await apiClient.patch<SettingsPayload>('/api/v1/admin/settings', {
        election_date: electionDate || null,
        election_start_time: electionStartTime || '14:00',
        operator_auth_mode: authMode,
      });
      setData(updated);
      setElectionStartTime(updated.settings.election_start_time ?? '14:00');
      setFeedback({
        variant: 'success',
        title: 'Pengaturan Disimpan',
        message: 'Jadwal tanggal, jam mulai (WITA), dan mode akses Operator telah diperbarui.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menyimpan',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTogglePublicRecap() {
    if (!data) return;
    const nextEnabled = !data.settings.is_public_recap_enabled;
    setFeedback(null);
    setIsTogglingPublic(true);
    try {
      const updated = await apiClient.patch<SettingsPayload>('/api/v1/admin/settings', {
        is_public_recap_enabled: nextEnabled,
      });
      setData(updated);
      setFeedback({
        variant: 'success',
        title: nextEnabled ? 'Halaman Publik Dibuka' : 'Halaman Publik Ditutup Sementara',
        message: nextEnabled
          ? 'Masyarakat umum kini dapat kembali mengakses rekapitulasi suara di halaman utama.'
          : 'Halaman rekapitulasi publik kini disembunyikan sementara dan tidak menampilkan angka suara.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Mengubah Visibilitas Publik',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsTogglingPublic(false);
    }
  }

  async function handleRotateLeaderLink() {
    setFeedback(null);
    setCopiedLeaderUrl(false);
    setIsRotatingLeaderLink(true);
    try {
      const result = await apiClient.post<RotateLeaderLinkResponse>(
        '/api/v1/admin/settings/leader-link',
        {},
      );
      setData({
        settings: result.settings,
        schedule_status: result.schedule_status,
      });
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      setOneTimeLeaderUrl(`${origin}/pimpinan/login?token=${result.one_time_leader_token}`);
      setFeedback({
        variant: 'success',
        title: 'Link Khusus Pimpinan Diterbitkan',
        message:
          'Salin tautan di bawah ini sekarang. Tautan lama (jika ada) otomatis dinonaktifkan.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menerbitkan Link Pimpinan',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsRotatingLeaderLink(false);
    }
  }

  async function handleCopyLeaderUrl() {
    if (!oneTimeLeaderUrl) return;
    try {
      await navigator.clipboard.writeText(oneTimeLeaderUrl);
      setCopiedLeaderUrl(true);
      setTimeout(() => setCopiedLeaderUrl(false), 2500);
    } catch {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menyalin',
        message: 'Salin tautan secara manual dari kotak URL di bawah.',
      });
    }
  }

  async function handleCloseElection() {
    setFeedback(null);
    setIsTogglingLock(true);
    try {
      const updated = await apiClient.post<SettingsPayload>(
        '/api/v1/admin/settings/close-election',
        {
          confirm: true,
          reason: closeReason.trim() || undefined,
        },
      );
      setData(updated);
      setShowCloseModal(false);
      setCloseReason('');
      setFeedback({
        variant: 'success',
        title: 'Pelaksanaan Ditutup',
        message: 'Seluruh proses penginputan oleh Operator kini dikunci permanen.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menutup Pelaksanaan',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsTogglingLock(false);
    }
  }

  async function handleReopenElection() {
    setFeedback(null);
    setIsTogglingLock(true);
    try {
      const updated = await apiClient.patch<SettingsPayload>('/api/v1/admin/settings', {
        is_manually_closed: false,
      });
      setData(updated);
      setShowReopenModal(false);
      setFeedback({
        variant: 'success',
        title: 'Penguncian Manual Dibuka',
        message: 'Status kini mengikuti tanggal pelaksanaan WITA yang ditetapkan.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Membuka Penguncian',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsTogglingLock(false);
    }
  }

  const schedule = data?.schedule_status;
  const settings = data?.settings;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminNav />

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">Pengaturan Sistem</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Atur tanggal &amp; jam pelaksanaan Pilkades (WITA), metode masuk Operator, dan kunci
            masa input.
          </p>
        </div>

        {feedback && (
          <ToastBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        ) : (
          <>
            {schedule && (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                      <CardTitle>Status Jendela Input Operator</CardTitle>
                    </div>
                    <Badge variant={schedule.is_open ? 'valid' : 'locked'}>
                      {schedule.is_open ? 'INPUT SEDANG DIBUKA' : 'INPUT TERKUNCI'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-[#475569]">Waktu Server WITA Sekarang</p>
                    <p className="mt-0.5 font-semibold text-[#0F172A]">
                      {formatShortDateID(schedule.today_wita)} • {schedule.current_time_wita} WITA
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-[#475569]">Jadwal Pelaksanaan Aktif</p>
                    <p className="mt-0.5 font-semibold text-[#0F172A]">
                      {formatShortDateID(schedule.election_date)} • Mulai{' '}
                      {schedule.election_start_time} WITA
                    </p>
                  </div>
                  {!schedule.is_open && schedule.reason && (
                    <p className="sm:col-span-2 text-xs font-medium text-[#B91C1C]">
                      Alasan terkunci: {schedule.reason}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Jadwal Pelaksanaan &amp; Mode Akses Operator</CardTitle>
                <CardDescription>
                  Operator hanya dapat menyimpan atau mengirim data pada tanggal pelaksanaan mulai
                  pukul yang ditetapkan (zona waktu WITA) hingga ditutup oleh Admin.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        label="Tanggal Pelaksanaan Pilkades (WITA)"
                        type="date"
                        value={electionDate}
                        onChange={(e) => setElectionDate(e.target.value)}
                        required
                      />
                      <Input
                        label="Jam Mulai Penghitungan Suara (WITA)"
                        type="time"
                        value={electionStartTime}
                        onChange={(e) => setElectionStartTime(e.target.value)}
                        helperText="Jadwal baku mulai pukul 14:00 WITA (jam 2 siang)."
                        required
                      />
                    </div>
                    {schedule && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setElectionDate(schedule.today_wita)}
                        >
                          Set Tanggal Hari Ini ({schedule.today_wita})
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setElectionStartTime('14:00')}
                        >
                          Set Jam 14:00 WITA (Default)
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setElectionStartTime(schedule.current_time_wita)}
                        >
                          Set Jam Sekarang ({schedule.current_time_wita} WITA)
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-sm font-medium text-[#0F172A]">
                      Mode Masuk Operator yang Diaktifkan
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {AUTH_MODE_OPTIONS.map((opt) => {
                        const selected = authMode === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setAuthMode(opt.value)}
                            className={cn(
                              'flex min-h-[76px] flex-col items-start rounded-xl border p-3.5 text-left transition',
                              selected
                                ? 'border-[#0F766E] bg-teal-50/70 ring-1 ring-[#0F766E]'
                                : 'border-slate-200 bg-white hover:bg-slate-50',
                            )}
                          >
                            <span className="text-sm font-bold text-[#0F172A]">{opt.title}</span>
                            <span className="mt-1 text-xs leading-relaxed text-[#475569]">
                              {opt.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" size="lg" isLoading={isSaving} className="w-full sm:w-auto">
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Simpan Pengaturan
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#1E3A8A]">
                    {settings?.is_public_recap_enabled ? (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    )}
                    <CardTitle>Visibilitas Rekapitulasi Publik</CardTitle>
                  </div>
                  <Badge variant={settings?.is_public_recap_enabled ? 'valid' : 'draft'}>
                    {settings?.is_public_recap_enabled
                      ? 'Terbuka untuk Publik'
                      : 'Ditutup Sementara'}
                  </Badge>
                </div>
                <CardDescription>
                  Sembunyikan sementara halaman utama (`/`) dan detail desa (`/desa/[id]`) saat
                  proses pemilihan berlangsung, lalu buka kembali setelah penghitungan usai.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#475569]">
                  {settings?.is_public_recap_enabled
                    ? 'Masyarakat umum saat ini dapat melihat perolehan suara di halaman publik.'
                    : 'Halaman publik sedang ditutup sementara. Pimpinan tetap dapat memantau melalui Portal Pimpinan.'}
                </p>
                <Button
                  type="button"
                  variant={settings?.is_public_recap_enabled ? 'outline' : 'primary'}
                  onClick={handleTogglePublicRecap}
                  isLoading={isTogglingPublic}
                  className={cn(
                    'shrink-0',
                    settings?.is_public_recap_enabled &&
                      'border-amber-300 text-amber-800 hover:bg-amber-50',
                  )}
                >
                  {settings?.is_public_recap_enabled ? (
                    <>
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                      Tutup Halaman Publik Sementara
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      Buka Kembali Halaman Publik
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#1E3A8A]">
                    <Link2 className="h-5 w-5" aria-hidden="true" />
                    <CardTitle>Link Khusus Portal Pimpinan (`/pimpinan`)</CardTitle>
                  </div>
                  <Badge variant={settings?.has_leader_link ? 'valid' : 'neutral'}>
                    {settings?.has_leader_link ? 'Link Aktif' : 'Belum Diterbitkan'}
                  </Badge>
                </div>
                <CardDescription>
                  Satu tautan khusus (Magic Link) untuk pimpinan memantau Rekap 77 Desa, Monitoring
                  TPS, dan Selisih Tipis secara hanya-baca tanpa akses foto Form C1.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[#475569]">
                    Versi token saat ini:{' '}
                    <span className="font-semibold text-[#0F172A]">
                      v{settings?.leader_token_version ?? 1}
                    </span>
                    . Menerbitkan ulang tautan akan otomatis menonaktifkan tautan pimpinan lama.
                  </p>
                  <Button
                    type="button"
                    onClick={handleRotateLeaderLink}
                    isLoading={isRotatingLeaderLink}
                    className="shrink-0"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    {settings?.has_leader_link
                      ? 'Rotasi / Buat Link Baru'
                      : 'Terbitkan Link Pimpinan'}
                  </Button>
                </div>

                {oneTimeLeaderUrl && (
                  <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                    <p className="text-xs font-bold text-[#1E3A8A]">
                      Tautan Portal Pimpinan (Tampil Satu Kali — Simpan Sekarang):
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        readOnly
                        value={oneTimeLeaderUrl}
                        aria-label="Tautan khusus portal pimpinan"
                        onClick={(e) => e.currentTarget.select()}
                        className="min-h-[40px] flex-1 rounded-lg border border-blue-200 bg-white px-3 font-mono text-xs text-[#0F172A] focus:outline-none"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyLeaderUrl}
                        className="shrink-0 border-blue-300 bg-white text-[#1E3A8A] hover:bg-blue-50"
                      >
                        {copiedLeaderUrl ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            Salin Link
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-red-200">
              <CardHeader className="border-red-100 bg-red-50/50">
                <div className="flex items-center gap-2 text-[#B91C1C]">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  <CardTitle className="text-[#B91C1C]">
                    Penguncian Manual Masa Pelaksanaan
                  </CardTitle>
                </div>
                <CardDescription>
                  Gunakan kontrol ini untuk menutup seluruh penginputan Operator seketika setelah
                  pemungutan dan penghitungan selesai.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {settings?.is_manually_closed ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm">
                      <p className="font-semibold text-[#B91C1C]">
                        Pelaksanaan telah ditutup secara manual.
                      </p>
                      <p className="mt-0.5 text-xs text-[#475569]">
                        Ditutup pada: {formatDateWita(settings.closed_at)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setShowReopenModal(true)}
                      className="border-red-300 text-[#B91C1C] hover:bg-red-50"
                    >
                      <LockOpen className="h-4 w-4" aria-hidden="true" />
                      Buka Kembali Penginputan
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#475569]">
                      Setelah ditutup, Operator tidak dapat menyimpan draft maupun mengunggah Form
                      C1. Admin tetap bisa menyelesaikan verifikasi tertunda.
                    </p>
                    <Button
                      variant="danger"
                      onClick={() => setShowCloseModal(true)}
                      className="shrink-0"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      Selesaikan &amp; Kunci Sekarang
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>

      <Modal
        open={showCloseModal}
        title="Tutup & Kunci Pelaksanaan?"
        description="Seluruh Operator lapangan akan langsung kehilangan akses simpan draft dan submit final."
        onClose={() => !isTogglingLock && setShowCloseModal(false)}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setShowCloseModal(false)}
              disabled={isTogglingLock}
            >
              Batal
            </Button>
            <Button variant="danger" onClick={handleCloseElection} isLoading={isTogglingLock}>
              Ya, Tutup &amp; Kunci Semua Input
            </Button>
          </>
        }
      >
        <Input
          label="Catatan Penutupan (Opsional)"
          placeholder="Contoh: Seluruh TPS selesai dihitung pukul 17:00 WITA"
          value={closeReason}
          onChange={(e) => setCloseReason(e.target.value)}
        />
      </Modal>

      <Modal
        open={showReopenModal}
        title="Buka Kembali Penguncian Manual?"
        description="Penginputan Operator akan dibuka kembali apabila tanggal hari ini dan jam server (WITA) sudah memasuki jadwal pelaksanaan yang ditetapkan."
        onClose={() => !isTogglingLock && setShowReopenModal(false)}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setShowReopenModal(false)}
              disabled={isTogglingLock}
            >
              Batal
            </Button>
            <Button onClick={handleReopenElection} isLoading={isTogglingLock}>
              Ya, Buka Kembali
            </Button>
          </>
        }
      />
    </div>
  );
}
