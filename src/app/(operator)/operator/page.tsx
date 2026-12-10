'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarClock,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TpsGrid, type TpsGridItem } from '@/components/shared/TpsGrid';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import type { ScheduleStatus, TpsStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatNumberID, formatShortDateID } from '@/shared/utils/formatters';
import { compressC1Image } from '@/shared/utils/image-compress';
import { ALLOWED_IMAGE_MIMES, MAX_C1_FILE_SIZE_BYTES } from '@/shared/utils/magic-bytes';

type AssignmentScope = 'SINGLE_TPS' | 'SINGLE_VILLAGE' | 'MULTI_VILLAGES' | 'ALL_VILLAGES';

interface OperatorCandidateItem {
  id: string;
  ballot_number: number;
  full_name: string;
}

interface OperatorVillageItem {
  id: string;
  name: string;
  district_id: string;
  district_name: string;
  tps_count: number;
  candidates: OperatorCandidateItem[];
  tps_list: Array<
    TpsGridItem & {
      submitted_at: string | null;
      verified_at: string | null;
      updated_at: string | null;
    }
  >;
}

interface OperatorVillagesResponse {
  operator: {
    id: string;
    full_name: string;
    village_id: string | null;
    tps_number: number | null;
    assignment_scope: AssignmentScope;
  };
  schedule_status: ScheduleStatus;
  villages: OperatorVillageItem[];
}

interface TpsVoteEntryView {
  candidate_id: string;
  ballot_number: number;
  full_name: string;
  votes: number;
  has_saved_entry: boolean;
}

interface OperatorTpsDetailResponse {
  village: {
    id: string;
    name: string;
    district_id: string;
    district_name: string;
    tps_count: number;
  };
  tps_number: number;
  status: TpsStatus;
  is_locked: boolean;
  lock_reason: string | null;
  schedule_status: ScheduleStatus;
  submission: {
    id: string;
    status: TpsStatus;
    has_c1_photo: boolean;
    c1_preview_url: string | null;
    c1_uploaded_at: string | null;
    submitted_at: string | null;
    verified_at: string | null;
    admin_notes: string | null;
    is_corrected_by_admin: boolean;
    updated_at: string;
  } | null;
  entries: TpsVoteEntryView[];
  total_votes: number;
}

interface DraftSaveResponse {
  submission_id: string;
  village_id: string;
  tps_number: number;
  status: 'DRAFT';
  total_votes: number;
  entries: TpsVoteEntryView[];
  saved_at: string;
}

interface C1UploadResponse {
  submission_id: string;
  village_id: string;
  tps_number: number;
  status: 'DRAFT';
  has_c1_photo: boolean;
  c1_uploaded_at: string;
  c1_preview_url: string | null;
  mime: string;
  size_bytes: number;
}

interface SubmitFinalResponse {
  submission_id: string;
  village_id: string;
  tps_number: number;
  status: TpsStatus;
  submitted_at: string | null;
  total_votes: number;
  is_locked: boolean;
}

interface FeedbackState {
  variant: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  canRetryDraft?: boolean;
}

function formatBytesKB(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function sanitizeVoteDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const numeric = Number.parseInt(digits, 10);
  if (Number.isNaN(numeric)) return '0';
  return String(Math.min(numeric, 100000));
}

function parseVoteInt(val: string | undefined): number {
  if (!val) return 0;
  const parsed = Number.parseInt(val, 10);
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return Math.min(parsed, 100000);
}

export default function OperatorTallyPage() {
  const router = useRouter();

  const [villagesData, setVillagesData] = useState<OperatorVillagesResponse | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState<string | null>(null);

  const [villageSearch, setVillageSearch] = useState('');
  const [selectedVillageId, setSelectedVillageId] = useState<string>('');
  const [selectedTpsNumber, setSelectedTpsNumber] = useState<number | null>(null);

  const [tpsDetail, setTpsDetail] = useState<OperatorTpsDetailResponse | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const [voteInputs, setVoteInputs] = useState<Record<string, string>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isUploadingC1, setIsUploadingC1] = useState(false);
  const [c1CompressionInfo, setC1CompressionInfo] = useState<string | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmittingFinal, setIsSubmittingFinal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const c1SectionRef = useRef<HTMLDivElement | null>(null);

  const applyLoadedDetail = useCallback((detail: OperatorTpsDetailResponse) => {
    setTpsDetail(detail);
    const initialVotes: Record<string, string> = {};
    for (const entry of detail.entries) {
      initialVotes[entry.candidate_id] = String(entry.votes);
    }
    setVoteInputs(initialVotes);
    setHasUnsavedChanges(false);
    setLastSavedAt(detail.submission?.updated_at ?? null);
    setC1CompressionInfo(null);
  }, []);

  const loadTpsDetail = useCallback(
    async (villageId: string, tpsNumber: number) => {
      setIsDetailLoading(true);
      try {
        const detail = await apiClient.get<OperatorTpsDetailResponse>(
          `/api/v1/operator/tps?village_id=${encodeURIComponent(villageId)}&tps_number=${tpsNumber}`,
        );
        applyLoadedDetail(detail);
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          router.replace('/operator/login');
          return;
        }
        setFeedback({
          variant: 'error',
          title: 'Gagal memuat detail TPS',
          message: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengambil data TPS.',
        });
      } finally {
        setIsDetailLoading(false);
      }
    },
    [applyLoadedDetail, router],
  );

  const refreshVillagesList = useCallback(async () => {
    try {
      const data = await apiClient.get<OperatorVillagesResponse>('/api/v1/operator/villages');
      setVillagesData(data);
      return data;
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace('/operator/login');
      }
      return null;
    }
  }, [router]);

  const fetchWorkspaceData = useCallback(async (): Promise<boolean> => {
    try {
      const data = await apiClient.get<OperatorVillagesResponse>('/api/v1/operator/villages');
      setVillagesData(data);

      if (data.villages.length > 0) {
        const firstVillage = data.villages[0];
        setSelectedVillageId((prev) => prev || firstVillage.id);

        if (
          data.operator.assignment_scope === 'SINGLE_TPS' &&
          firstVillage.tps_list.length === 1
        ) {
          const assignedTps = firstVillage.tps_list[0].tps_number;
          setSelectedVillageId(firstVillage.id);
          setSelectedTpsNumber(assignedTps);
          const detail = await apiClient.get<OperatorTpsDetailResponse>(
            `/api/v1/operator/tps?village_id=${encodeURIComponent(firstVillage.id)}&tps_number=${assignedTps}`,
          );
          applyLoadedDetail(detail);
        }
      }
      return true;
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace('/operator/login');
        return false;
      }
      setInitialError(
        err instanceof Error ? err.message : 'Gagal memuat ruang kerja operator.',
      );
      return false;
    } finally {
      setIsInitialLoading(false);
    }
  }, [applyLoadedDetail, router]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const data = await apiClient.get<OperatorVillagesResponse>('/api/v1/operator/villages');
        if (!active) return;
        setVillagesData(data);

        if (data.villages.length > 0) {
          const firstVillage = data.villages[0];
          setSelectedVillageId((prev) => prev || firstVillage.id);

          if (
            data.operator.assignment_scope === 'SINGLE_TPS' &&
            firstVillage.tps_list.length === 1
          ) {
            const assignedTps = firstVillage.tps_list[0].tps_number;
            setSelectedVillageId(firstVillage.id);
            setSelectedTpsNumber(assignedTps);
            const detail = await apiClient.get<OperatorTpsDetailResponse>(
              `/api/v1/operator/tps?village_id=${encodeURIComponent(firstVillage.id)}&tps_number=${assignedTps}`,
            );
            if (!active) return;
            applyLoadedDetail(detail);
          }
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          router.replace('/operator/login');
          return;
        }
        setInitialError(
          err instanceof Error ? err.message : 'Gagal memuat ruang kerja operator.',
        );
      } finally {
        if (active) {
          setIsInitialLoading(false);
        }
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [applyLoadedDetail, router]);

  const handleRetryInit = () => {
    setIsInitialLoading(true);
    setInitialError(null);
    void fetchWorkspaceData();
  };

  const filteredVillages = useMemo(() => {
    if (!villagesData) return [];
    const term = villageSearch.trim().toLowerCase();
    if (!term) return villagesData.villages;
    return villagesData.villages.filter(
      (v) =>
        v.name.toLowerCase().includes(term) || v.district_name.toLowerCase().includes(term),
    );
  }, [villagesData, villageSearch]);

  const activeVillage = useMemo(() => {
    if (!villagesData) return null;
    return (
      villagesData.villages.find((v) => v.id === selectedVillageId) ??
      villagesData.villages[0] ??
      null
    );
  }, [villagesData, selectedVillageId]);

  const canSwitchTps = useMemo(() => {
    if (!villagesData) return false;
    return (
      villagesData.villages.length > 1 ||
      (activeVillage ? activeVillage.tps_list.length > 1 : false)
    );
  }, [villagesData, activeVillage]);

  const liveTotalVotes = useMemo(() => {
    if (!tpsDetail) return 0;
    return tpsDetail.entries.reduce(
      (sum, entry) => sum + parseVoteInt(voteInputs[entry.candidate_id]),
      0,
    );
  }, [tpsDetail, voteInputs]);

  const handleSelectTps = async (tpsNumber: number) => {
    if (!activeVillage) return;
    setFeedback(null);
    setSelectedTpsNumber(tpsNumber);
    await loadTpsDetail(activeVillage.id, tpsNumber);
  };

  const handleBackToSelector = async () => {
    setSelectedTpsNumber(null);
    setTpsDetail(null);
    setFeedback(null);
    setHasUnsavedChanges(false);
    await refreshVillagesList();
  };

  const handleVoteChange = (candidateId: string, rawValue: string) => {
    const cleaned = sanitizeVoteDigits(rawValue);
    setVoteInputs((prev) => ({
      ...prev,
      [candidateId]: cleaned,
    }));
    setHasUnsavedChanges(true);
  };

  const saveDraftInternal = async (): Promise<DraftSaveResponse> => {
    if (!tpsDetail) {
      throw new Error('Detail TPS belum dimuat.');
    }
    const entries = tpsDetail.entries.map((entry) => ({
      candidate_id: entry.candidate_id,
      votes: parseVoteInt(voteInputs[entry.candidate_id]),
    }));

    return apiClient.put<DraftSaveResponse>('/api/v1/operator/tps/draft', {
      village_id: tpsDetail.village.id,
      tps_number: tpsDetail.tps_number,
      entries,
    });
  };

  const handleSaveDraft = async () => {
    if (!tpsDetail || tpsDetail.is_locked) return;
    setIsSavingDraft(true);
    setFeedback(null);
    try {
      const saved = await saveDraftInternal();
      setTpsDetail((prev) =>
        prev
          ? {
              ...prev,
              status: 'DRAFT',
              entries: saved.entries,
              total_votes: saved.total_votes,
              submission: prev.submission
                ? { ...prev.submission, status: 'DRAFT', updated_at: saved.saved_at }
                : {
                    id: saved.submission_id,
                    status: 'DRAFT',
                    has_c1_photo: false,
                    c1_preview_url: null,
                    c1_uploaded_at: null,
                    submitted_at: null,
                    verified_at: null,
                    admin_notes: null,
                    is_corrected_by_admin: false,
                    updated_at: saved.saved_at,
                  },
            }
          : prev,
      );

      const syncedInputs: Record<string, string> = {};
      for (const item of saved.entries) {
        syncedInputs[item.candidate_id] = String(item.votes);
      }
      setVoteInputs(syncedInputs);
      setHasUnsavedChanges(false);
      setLastSavedAt(saved.saved_at);
      setFeedback({
        variant: 'success',
        title: 'Draft suara tersimpan',
        message: `Total sementara ${formatNumberID(saved.total_votes)} suara di Desa ${tpsDetail.village.name} TPS ${tpsDetail.tps_number}.`,
      });
      void refreshVillagesList();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace('/operator/login');
        return;
      }
      setFeedback({
        variant: 'error',
        title: 'Gagal menyimpan draft suara',
        message:
          err instanceof Error
            ? `${err.message} Angka yang Anda ketik tetap aman di layar.`
            : 'Koneksi bermasalah. Angka yang Anda ketik tetap aman di layar.',
        canRetryDraft: true,
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleC1FileSelected = async (
    file: File | undefined,
    inputElement: HTMLInputElement | null,
  ) => {
    if (!file || !tpsDetail || tpsDetail.is_locked) return;

    try {
      const allowedSet = new Set<string>(ALLOWED_IMAGE_MIMES);
      if (!allowedSet.has(file.type)) {
        setFeedback({
          variant: 'error',
          title: 'Format gambar tidak didukung',
          message: 'Hanya gambar JPEG, PNG, atau WebP asli yang diperbolehkan.',
        });
        return;
      }

      setIsUploadingC1(true);
      setFeedback(null);

      const originalSize = file.size;
      const compressed = await compressC1Image(file, 1600, 0.82);

      if (compressed.size > MAX_C1_FILE_SIZE_BYTES) {
        setFeedback({
          variant: 'error',
          title: 'Ukuran foto terlalu besar',
          message: 'Setelah kompresi ukuran foto masih melebihi batas 5 MB. Ambil foto lebih jelas dengan resolusi sedang.',
        });
        return;
      }

      const formData = new FormData();
      formData.append('village_id', tpsDetail.village.id);
      formData.append('tps_number', String(tpsDetail.tps_number));
      formData.append('file', compressed, compressed.name);

      const uploaded = await apiClient.upload<C1UploadResponse>(
        '/api/v1/operator/tps/c1-upload',
        formData,
        'POST',
      );

      setTpsDetail((prev) =>
        prev
          ? {
              ...prev,
              status: 'DRAFT',
              submission: prev.submission
                ? {
                    ...prev.submission,
                    status: 'DRAFT',
                    has_c1_photo: true,
                    c1_preview_url: uploaded.c1_preview_url,
                    c1_uploaded_at: uploaded.c1_uploaded_at,
                    updated_at: uploaded.c1_uploaded_at,
                  }
                : {
                    id: uploaded.submission_id,
                    status: 'DRAFT',
                    has_c1_photo: true,
                    c1_preview_url: uploaded.c1_preview_url,
                    c1_uploaded_at: uploaded.c1_uploaded_at,
                    submitted_at: null,
                    verified_at: null,
                    admin_notes: null,
                    is_corrected_by_admin: false,
                    updated_at: uploaded.c1_uploaded_at,
                  },
            }
          : prev,
      );

      setC1CompressionInfo(
        `Terkirim ${formatBytesKB(uploaded.size_bytes)} (dari ${formatBytesKB(originalSize)})`,
      );
      setFeedback({
        variant: 'success',
        title: 'Foto Form C1 berhasil diunggah',
        message: 'Bukti foto telah tersimpan aman di penyimpanan terenkripsi.',
      });
      void refreshVillagesList();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace('/operator/login');
        return;
      }
      setFeedback({
        variant: 'error',
        title: 'Gagal mengunggah foto Form C1',
        message:
          err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah foto Form C1.',
      });
    } finally {
      setIsUploadingC1(false);
      if (inputElement) {
        inputElement.value = '';
      }
    }
  };

  const handleOpenSubmitModal = () => {
    if (!tpsDetail || tpsDetail.is_locked) return;
    if (!tpsDetail.submission?.has_c1_photo) {
      setFeedback({
        variant: 'warning',
        title: 'Foto Form C1 belum diunggah',
        message: 'Unggah foto bukti Form C1 terlebih dahulu sebelum menekan Submit Final.',
      });
      c1SectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setFeedback(null);
    setIsSubmitModalOpen(true);
  };

  const handleConfirmSubmitFinal = async () => {
    if (!tpsDetail || tpsDetail.is_locked) return;
    setIsSubmittingFinal(true);
    setFeedback(null);
    try {
      const needsDraftSave =
        hasUnsavedChanges || tpsDetail.entries.some((entry) => !entry.has_saved_entry);
      if (needsDraftSave) {
        await saveDraftInternal();
      }

      await apiClient.post<SubmitFinalResponse>('/api/v1/operator/tps/submit', {
        village_id: tpsDetail.village.id,
        tps_number: tpsDetail.tps_number,
        confirm_final: true,
      });

      setIsSubmitModalOpen(false);
      setHasUnsavedChanges(false);
      await Promise.all([
        loadTpsDetail(tpsDetail.village.id, tpsDetail.tps_number),
        refreshVillagesList(),
      ]);

      setFeedback({
        variant: 'success',
        title: 'Data TPS berhasil disubmit final',
        message:
          'Data sekarang berstatus Menunggu Verifikasi Admin dan terkunci untuk Operator.',
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace('/operator/login');
        return;
      }
      setIsSubmitModalOpen(false);
      setFeedback({
        variant: 'error',
        title: 'Submit Final gagal diproses',
        message:
          err instanceof Error ? err.message : 'Pastikan suara calon dan foto C1 sudah lengkap.',
      });
    } finally {
      setIsSubmittingFinal(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await apiClient.post('/api/v1/auth/operator/logout');
    } catch {
      // Tetap arahkan ke login meskipun request logout gagal
    } finally {
      router.replace('/operator/login');
      router.refresh();
    }
  };

  if (isInitialLoading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-10">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-[#475569]">
          Memuat ruang kerja Operator TPS...
        </p>
      </main>
    );
  }

  if (initialError || !villagesData) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-8">
        <ToastBanner
          variant="error"
          title="Gagal memuat data Operator"
          message={initialError ?? 'Silakan muat ulang halaman atau masuk kembali.'}
          action={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={handleRetryInit}>
                Coba Lagi
              </Button>
              <Button size="sm" variant="outline" onClick={() => router.replace('/operator/login')}>
                Ke Halaman Login
              </Button>
            </div>
          }
        />
      </main>
    );
  }

  const { operator, schedule_status: schedule } = villagesData;
  const scopeLabel =
    operator.assignment_scope === 'SINGLE_TPS' && activeVillage && operator.tps_number
      ? `Desa ${activeVillage.name} • TPS ${operator.tps_number}`
      : operator.assignment_scope === 'SINGLE_VILLAGE' && activeVillage
        ? `Desa ${activeVillage.name} (${activeVillage.tps_count} TPS)`
        : `Akses Lintas Desa (${villagesData.villages.length} Desa)`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28">
      {/* Header Atas Operator */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#0F172A]">
              Halo, {operator.full_name}
            </p>
            <p className="truncate text-xs font-medium text-[#0F766E]">{scopeLabel}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            isLoading={isLoggingOut}
            onClick={handleLogout}
            className="shrink-0"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4 py-4">
        {/* Status Jadwal Pelaksanaan WITA */}
        <div
          className={
            schedule.is_open
              ? 'flex items-start gap-3 rounded-xl border border-green-200 bg-[#DCFCE7] px-4 py-3 text-[#15803D]'
              : 'flex items-start gap-3 rounded-xl border border-red-200 bg-[#FEE2E2] px-4 py-3 text-[#B91C1C]'
          }
        >
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0 text-xs sm:text-sm">
            <p className="font-bold">
              {schedule.is_open ? 'Jadwal Input: TERBUKA' : 'Jadwal Input: TERKUNCI'}
            </p>
            <p className="mt-0.5 opacity-90">
              {schedule.is_open
                ? `Tanggal Pelaksanaan: ${formatShortDateID(schedule.election_date)} • Mulai ${schedule.election_start_time} WITA`
                : schedule.reason ?? `Hari ini (${formatShortDateID(schedule.today_wita)} ${schedule.current_time_wita} WITA) di luar jadwal penginputan.`}
            </p>
          </div>
        </div>

        {/* Feedback / Error Banner */}
        {feedback && (
          <ToastBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
            action={
              feedback.canRetryDraft ? (
                <Button size="sm" variant="danger" isLoading={isSavingDraft} onClick={handleSaveDraft}>
                  Coba Lagi
                </Button>
              ) : undefined
            }
          />
        )}

        {/* MODE 1: PEMILIH DESA & GRID TPS */}
        {selectedTpsNumber === null && (
          <div className="space-y-4">
            {villagesData.villages.length > 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">1. Pilih Desa</CardTitle>
                  <CardDescription>
                    Cari kecamatan/desa lalu pilih desa tujuan penginputan suara.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={villageSearch}
                      onChange={(e) => setVillageSearch(e.target.value)}
                      placeholder="Cari nama desa atau kecamatan..."
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-base text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                    />
                  </div>
                  <select
                    aria-label="Pilih Desa"
                    value={activeVillage?.id ?? ''}
                    onChange={(e) => {
                      setSelectedVillageId(e.target.value);
                      setSelectedTpsNumber(null);
                    }}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base font-medium text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    {filteredVillages.map((v) => (
                      <option key={v.id} value={v.id}>
                        Kec. {v.district_name} — {v.name} ({v.tps_count} TPS)
                      </option>
                    ))}
                  </select>
                </CardContent>
              </Card>
            )}

            {activeVillage && (
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {villagesData.villages.length > 1 ? '2. Pilih TPS' : 'Pilih TPS'} — Desa{' '}
                        {activeVillage.name}
                      </CardTitle>
                      <CardDescription>
                        Kec. {activeVillage.district_name} • Total {activeVillage.tps_count} TPS (
                        {activeVillage.candidates.length} calon)
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void refreshVillagesList()}
                      aria-label="Segarkan status TPS"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <TpsGrid
                    items={activeVillage.tps_list}
                    selectedTps={selectedTpsNumber}
                    onSelect={(tps) => void handleSelectTps(tps)}
                  />
                  <p className="text-xs text-[#475569]">
                    Ketuk kotak TPS berstatus <strong>Kosong</strong> atau{' '}
                    <strong>Draft</strong> untuk menginput/memperbarui suara, atau ketuk TPS{' '}
                    <strong>Menunggu / Valid</strong> untuk melihat rinciannya.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* MODE 2: FORM INPUT SUARA & UNGGAH C1 */}
        {selectedTpsNumber !== null && (
          <div className="space-y-4">
            {/* Sub-header TPS terpilih */}
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="min-w-0 space-y-1">
                  {canSwitchTps && (
                    <button
                      type="button"
                      onClick={() => void handleBackToSelector()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Daftar TPS</span>
                    </button>
                  )}
                  <h1 className="text-lg font-bold text-[#0F172A]">
                    Desa {tpsDetail?.village.name ?? activeVillage?.name} — TPS{' '}
                    {selectedTpsNumber}
                  </h1>
                  <p className="text-xs text-[#475569]">
                    Kec. {tpsDetail?.village.district_name ?? activeVillage?.district_name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {tpsDetail && <StatusBadge status={tpsDetail.status} />}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      activeVillage && void loadTpsDetail(activeVillage.id, selectedTpsNumber)
                    }
                    aria-label="Muat ulang detail TPS"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isDetailLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {isDetailLoading && !tpsDetail ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <Loader2 className="h-7 w-7 animate-spin text-[#0F766E]" aria-hidden="true" />
                  <p className="mt-2 text-xs text-[#475569]">Memuat data suara TPS...</p>
                </CardContent>
              </Card>
            ) : (
              tpsDetail && (
                <>
                  {/* Banner status kunci atau hasil verifikasi */}
                  {tpsDetail.status === 'TERVERIFIKASI' && (
                    <ToastBanner
                      variant="success"
                      title="Data TPS Telah Terverifikasi (Valid)"
                      message={`Diverifikasi ${formatDateWita(tpsDetail.submission?.verified_at)}.${tpsDetail.submission?.is_corrected_by_admin ? ' Terdapat penyesuaian angka oleh Admin sesuai bukti C1.' : ''}${tpsDetail.submission?.admin_notes ? ` Catatan Admin: "${tpsDetail.submission.admin_notes}"` : ''}`}
                    />
                  )}

                  {tpsDetail.status === 'MENUNGGU_VERIFIKASI' && (
                    <ToastBanner
                      variant="info"
                      title="Sudah Submit Final — Menunggu Verifikasi Admin"
                      message={`Dikirim pada ${formatDateWita(tpsDetail.submission?.submitted_at)}. Data terkunci dan tidak dapat diubah kembali oleh Operator.`}
                    />
                  )}

                  {tpsDetail.status === 'DRAFT' && tpsDetail.submission?.admin_notes && (
                    <ToastBanner
                      variant="error"
                      title="Dikembalikan oleh Admin untuk Diperbaiki"
                      message={`Catatan Admin: "${tpsDetail.submission.admin_notes}". Silakan perbaiki angka suara atau foto Form C1 lalu tekan Submit Final kembali.`}
                    />
                  )}

                  {tpsDetail.is_locked &&
                    tpsDetail.status !== 'TERVERIFIKASI' &&
                    tpsDetail.status !== 'MENUNGGU_VERIFIKASI' && (
                      <ToastBanner
                        variant="error"
                        title="Form Penginputan Terkunci"
                        message={
                          tpsDetail.lock_reason ??
                          'Penginputan tidak diizinkan di luar jadwal pelaksanaan WITA.'
                        }
                      />
                    )}

                  {/* Seksi 1: Input Perolehan Suara Calon */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <CardTitle className="text-base">
                            Input Perolehan Suara Calon
                          </CardTitle>
                          <CardDescription>
                            Masukkan angka suara sah masing-masing calon pada TPS{' '}
                            {tpsDetail.tps_number}.
                          </CardDescription>
                        </div>
                        {tpsDetail.is_locked && (
                          <Badge variant="locked">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Terkunci</span>
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {tpsDetail.entries.length === 0 ? (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                          Belum ada calon aktif terdaftar untuk desa ini. Hubungi Admin.
                        </p>
                      ) : (
                        tpsDetail.entries.map((entry) => (
                          <div
                            key={entry.candidate_id}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-xs font-bold text-white tabular-nums">
                                  {entry.ballot_number}
                                </span>
                                <span className="text-sm font-bold text-[#0F172A]">
                                  {entry.full_name}
                                </span>
                              </div>
                            </div>
                            <div className="mt-2.5">
                              <label
                                htmlFor={`votes-${entry.candidate_id}`}
                                className="mb-1 block text-xs font-semibold text-[#475569]"
                              >
                                Perolehan Suara (No. Urut {entry.ballot_number})
                              </label>
                              <input
                                id={`votes-${entry.candidate_id}`}
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                disabled={tpsDetail.is_locked}
                                value={voteInputs[entry.candidate_id] ?? '0'}
                                onChange={(e) =>
                                  handleVoteChange(entry.candidate_id, e.target.value)
                                }
                                onFocus={(e) => e.currentTarget.select()}
                                className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base font-bold text-[#0F172A] tabular-nums focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600"
                              />
                            </div>
                          </div>
                        ))
                      )}

                      {/* Ringkasan Total Suara Live */}
                      <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3">
                        <div>
                          <p className="text-xs font-semibold text-[#0F766E]">
                            Total Suara Terinput
                          </p>
                          <p className="text-[11px] text-[#475569]">
                            {hasUnsavedChanges
                              ? 'Ada perubahan yang belum disimpan'
                              : lastSavedAt
                                ? `Tersimpan: ${formatDateWita(lastSavedAt)}`
                                : 'Belum pernah disimpan'}
                          </p>
                        </div>
                        <p className="text-xl font-extrabold text-[#0F172A] tabular-nums">
                          {formatNumberID(liveTotalVotes)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Seksi 2: Bukti Foto Form C1 */}
                  <div ref={c1SectionRef}>
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <CardTitle className="text-base">
                              Bukti Foto Form C1
                            </CardTitle>
                            <CardDescription>
                              Wajib diunggah sebelum Submit Final. Foto otomatis dikompresi
                              aman sebelum dikirim.
                            </CardDescription>
                          </div>
                          {tpsDetail.submission?.has_c1_photo ? (
                            <Badge variant="valid">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              <span>Terunggah</span>
                            </Badge>
                          ) : (
                            <Badge variant="draft">Wajib C1</Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {tpsDetail.submission?.has_c1_photo &&
                        tpsDetail.submission.c1_preview_url ? (
                          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900/5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={tpsDetail.submission.c1_preview_url}
                              alt={`Foto Bukti Form C1 TPS ${tpsDetail.tps_number}`}
                              className="max-h-80 w-full object-contain bg-slate-100"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-xs text-[#475569]">
                              <span>
                                Diunggah: {formatDateWita(tpsDetail.submission.c1_uploaded_at)}
                              </span>
                              {c1CompressionInfo && (
                                <span className="font-semibold text-[#0F766E]">
                                  {c1CompressionInfo}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center">
                            <Upload className="h-7 w-7 text-slate-400" aria-hidden="true" />
                            <p className="mt-2 text-xs font-semibold text-[#0F172A]">
                              Belum ada foto bukti Form C1
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#475569]">
                              Unggah 1x setelah penghitungan selesai &amp; sebelum Submit Final
                              (JPG, PNG, atau WebP maks. 5 MB).
                            </p>
                          </div>
                        )}

                        {!tpsDetail.is_locked && (
                          <>
                            <input
                              ref={cameraInputRef}
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              capture="environment"
                              className="hidden"
                              onChange={(e) =>
                                void handleC1FileSelected(
                                  e.target.files?.[0],
                                  cameraInputRef.current,
                                )
                              }
                            />
                            <input
                              ref={galleryInputRef}
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                void handleC1FileSelected(
                                  e.target.files?.[0],
                                  galleryInputRef.current,
                                )
                              }
                            />
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <Button
                                type="button"
                                variant="outline"
                                fullWidth
                                isLoading={isUploadingC1}
                                disabled={isSavingDraft || isSubmittingFinal}
                                onClick={() => cameraInputRef.current?.click()}
                              >
                                <Camera className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {tpsDetail.submission?.has_c1_photo
                                    ? 'Foto Ulang Kamera'
                                    : 'Ambil Foto Kamera'}
                                </span>
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                fullWidth
                                isLoading={isUploadingC1}
                                disabled={isSavingDraft || isSubmittingFinal}
                                onClick={() => galleryInputRef.current?.click()}
                              >
                                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                                <span>Pilih dari Galeri</span>
                              </Button>
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>

                    {!tpsDetail.is_locked && (
                      <Card className="border-teal-200 bg-teal-50/40">
                        <CardContent className="space-y-3 p-4">
                          <div>
                            <p className="text-sm font-bold text-[#0F172A]">
                              Pengiriman Akhir &amp; Penguncian Data TPS
                            </p>
                            <p className="mt-0.5 text-xs text-[#475569]">
                              Pastikan seluruh angka suara calon dan foto bukti Form C1 sudah benar
                              sebelum mengunci data secara permanen.
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="primary"
                            size="lg"
                            fullWidth
                            disabled={
                              isSavingDraft ||
                              isUploadingC1 ||
                              isSubmittingFinal ||
                              tpsDetail.entries.length === 0
                            }
                            onClick={handleOpenSubmitModal}
                          >
                            <Send className="h-4 w-4" aria-hidden="true" />
                            <span>Submit Final &amp; Kunci</span>
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </>
              )
            )}
          </div>
        )}
      </main>

      {/* Sticky Footer (Thumb Zone) khusus Simpan Draft saat form TPS terbuka & belum terkunci */}
      {tpsDetail && !tpsDetail.is_locked && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto max-w-xl px-4 py-3">
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSavingDraft}
              disabled={isUploadingC1 || isSubmittingFinal || tpsDetail.entries.length === 0}
              onClick={handleSaveDraft}
              className="bg-[#D97706] text-white hover:bg-[#B45309] focus-visible:ring-[#D97706]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Simpan Draft</span>
            </Button>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Penguncian Submit Final */}
      <Modal
        open={isSubmitModalOpen}
        title="Konfirmasi Submit Final & Kunci Data"
        description={
          tpsDetail
            ? `Desa ${tpsDetail.village.name} — TPS ${tpsDetail.tps_number} (Kec. ${tpsDetail.village.district_name})`
            : undefined
        }
        onClose={() => !isSubmittingFinal && setIsSubmitModalOpen(false)}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmittingFinal}
              onClick={() => setIsSubmitModalOpen(false)}
            >
              Periksa Lagi
            </Button>
            <Button
              type="button"
              variant="primary"
              isLoading={isSubmittingFinal}
              onClick={handleConfirmSubmitFinal}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Ya, Submit Final & Kunci</span>
            </Button>
          </>
        }
      >
        {tpsDetail && (
          <div className="space-y-3">
            <p className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2.5 text-xs font-medium text-[#B45309]">
              Setelah disubmit final, data suara dan foto Form C1 untuk TPS ini{' '}
              <strong>akan dikunci otomatis</strong> dan tidak dapat diubah kembali oleh
              Operator.
            </p>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50">
              {tpsDetail.entries.map((entry) => (
                <div
                  key={entry.candidate_id}
                  className="flex items-center justify-between px-3.5 py-2 text-xs sm:text-sm"
                >
                  <span className="font-medium text-[#0F172A]">
                    No. {entry.ballot_number} — {entry.full_name}
                  </span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {formatNumberID(parseVoteInt(voteInputs[entry.candidate_id]))}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-white px-3.5 py-2.5 text-sm font-bold text-[#0F766E]">
                <span>Total Suara</span>
                <span className="tabular-nums">{formatNumberID(liveTotalVotes)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
