'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  LayoutGrid,
  Loader2,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdminNav } from '@/components/shared/AdminNav';
import { C1Viewer } from '@/components/shared/C1Viewer';
import {
  CloseRaceTable,
  type CloseRacesResponse,
} from '@/components/shared/CloseRaceTable';
import {
  MonitoringMatrix,
  type MonitoringCategory,
  type MonitoringVillagesResponse,
} from '@/components/shared/MonitoringMatrix';
import { StatusBadge } from '@/components/shared/StatusBadge';
import {
  playVerificationChime,
  VerificationToast,
  type IncomingVerificationNotice,
} from '@/components/shared/VerificationToast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import { createClient as createSupabaseBrowserClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import type { TpsStatus } from '@/shared/types/api';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita, formatNumberID } from '@/shared/utils/formatters';

type StatusFilter = 'MENUNGGU_VERIFIKASI' | 'TERVERIFIKASI' | 'DRAFT' | 'ALL';
type SortOption = 'oldest_first' | 'newest_first';
type AdminMainTab = 'inbox' | 'monitoring' | 'close_races';

interface VerificationMeta {
  pending_count: number;
  draft_count: number;
  verified_count: number;
}

interface VerificationQueueItem {
  submission_id: string;
  village_id: string;
  village_name: string;
  district_id: string;
  district_name: string;
  tps_number: number;
  tps_count: number;
  status: 'DRAFT' | 'MENUNGGU_VERIFIKASI' | 'TERVERIFIKASI';
  has_c1_photo: boolean;
  c1_uploaded_at: string | null;
  operator_name_snapshot: string;
  submitted_at: string | null;
  verified_at: string | null;
  admin_notes: string | null;
  is_corrected_by_admin: boolean;
  total_votes: number;
  updated_at: string;
}

interface ListVerificationsResponse {
  items: VerificationQueueItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  meta: VerificationMeta;
  global_meta: VerificationMeta;
  districts: Array<{ id: string; name: string }>;
}

interface SubmissionVoteEntry {
  candidate_id: string;
  ballot_number: number;
  full_name: string;
  is_active: boolean;
  votes: number;
  has_saved_entry: boolean;
}

interface SubmissionAuditItem {
  id: string;
  actor_type: string;
  actor_name: string;
  action: string;
  created_at: string;
}

interface SubmissionDetailResponse {
  submission: {
    id: string;
    village_id: string;
    tps_number: number;
    status: 'DRAFT' | 'MENUNGGU_VERIFIKASI' | 'TERVERIFIKASI';
    has_c1_photo: boolean;
    c1_signed_url: string | null;
    c1_uploaded_at: string | null;
    operator_id: string | null;
    operator_name_snapshot: string;
    submitted_at: string | null;
    verified_by: string | null;
    verified_by_name: string | null;
    verified_at: string | null;
    admin_notes: string | null;
    is_corrected_by_admin: boolean;
    created_at: string;
    updated_at: string;
  };
  village: {
    id: string;
    name: string;
    district_id: string;
    district_name: string;
    tps_count: number;
  };
  entries: SubmissionVoteEntry[];
  total_votes: number;
  audit_logs: SubmissionAuditItem[];
  next_submission_id: string | null;
  meta: VerificationMeta;
  global_meta: VerificationMeta;
}

interface ApproveResponse {
  submission_id: string;
  village_id: string;
  tps_number: number;
  status: TpsStatus;
  verified_at: string | null;
  admin_notes: string | null;
  next_submission_id: string | null;
  meta: VerificationMeta;
  global_meta: VerificationMeta;
}

interface CorrectResponse {
  submission_id: string;
  status: TpsStatus;
  is_corrected_by_admin: boolean;
  c1_signed_url: string | null;
  verified_at: string | null;
  admin_notes: string | null;
  entries: SubmissionVoteEntry[];
  total_votes: number;
  next_submission_id: string | null;
  meta: VerificationMeta;
  global_meta: VerificationMeta;
}

interface SessionSnapshot {
  admin: { id: string; full_name: string; role: string } | null;
}

const SOUND_STORAGE_KEY = 'pilkades_admin_sound_enabled';
const VERIF_DISTRICT_STORAGE_KEY = 'pilkades_admin_verif_district_id';

function sanitizeDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '0';
  const parsed = Number.parseInt(digits, 10);
  if (Number.isNaN(parsed)) return '0';
  return String(Math.min(parsed, 100000));
}

function parseVoteInt(val: string | undefined): number {
  if (!val) return 0;
  const parsed = Number.parseInt(val, 10);
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return Math.min(parsed, 100000);
}

function AdminVerificationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab: AdminMainTab =
    searchParams.get('tab') === 'monitoring' ? 'monitoring' : 'inbox';

  const [activeTab, setActiveTab] = useState<AdminMainTab>(initialTab);
  const [adminName, setAdminName] = useState<string>('');
  const [realtimeState, setRealtimeState] = useState<'CONNECTING' | 'CONNECTED' | 'POLLING'>(
    'CONNECTING',
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [meta, setMeta] = useState<VerificationMeta>({
    pending_count: 0,
    draft_count: 0,
    verified_count: 0,
  });
  const [globalMeta, setGlobalMeta] = useState<VerificationMeta>({
    pending_count: 0,
    draft_count: 0,
    verified_count: 0,
  });
  const [districts, setDistricts] = useState<Array<{ id: string; name: string }>>([]);
  const [districtFilter, setDistrictFilter] = useState<string>('');

  // Queue state
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('MENUNGGU_VERIFIKASI');
  const [sortOrder, setSortOrder] = useState<SortOption>('oldest_first');
  const [page, setPage] = useState<number>(1);
  const [queueData, setQueueData] = useState<ListVerificationsResponse | null>(null);
  const [isQueueLoading, setIsQueueLoading] = useState<boolean>(true);

  // Selected submission detail & editor state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SubmissionDetailResponse | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState<boolean>(false);
  const [voteInputs, setVoteInputs] = useState<Record<string, string>>({});
  const [adminNotes, setAdminNotes] = useState<string>('');

  const [isApproving, setIsApproving] = useState<boolean>(false);
  const [isCorrecting, setIsCorrecting] = useState<boolean>(false);
  const [isReplacingC1, setIsReplacingC1] = useState<boolean>(false);
  const [isReopening, setIsReopening] = useState<boolean>(false);
  const [showReopenModal, setShowReopenModal] = useState<boolean>(false);
  const [reopenReason, setReopenReason] = useState<string>('');
  const [reopenError, setReopenError] = useState<string | null>(null);

  // Monitoring state
  const [monitoringData, setMonitoringData] = useState<MonitoringVillagesResponse | null>(null);
  const [isMonitoringLoading, setIsMonitoringLoading] = useState<boolean>(false);
  const [monitoringCategory, setMonitoringCategory] = useState<MonitoringCategory>('ALL');
  const [monitoringDistrictId, setMonitoringDistrictId] = useState<string>('');
  const [monitoringSearch, setMonitoringSearch] = useState<string>('');

  // Close-races monitoring state (Selisih Tipis <= 10)
  const [closeRacesData, setCloseRacesData] = useState<CloseRacesResponse | null>(null);
  const [isCloseRacesLoading, setIsCloseRacesLoading] = useState<boolean>(false);

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error' | 'info' | 'warning';
    title: string;
    message?: string;
  } | null>(null);
  const [incomingNotice, setIncomingNotice] = useState<IncomingVerificationNotice | null>(null);

  const knownPendingIdsRef = useRef<Set<string> | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const selectedIdRef = useRef<string | null>(selectedId);
  const activeTabRef = useRef<AdminMainTab>(activeTab);
  const districtFilterRef = useRef<string>(districtFilter);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    districtFilterRef.current = districtFilter;
  }, [districtFilter]);

  const handleAuthError = useCallback(
    (err: unknown): boolean => {
      if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
        router.replace('/admin/login');
        return true;
      }
      return false;
    },
    [router],
  );

  const applyDetail = useCallback((res: SubmissionDetailResponse) => {
    setDetail(res);
    setMeta(res.meta);
    setGlobalMeta(res.global_meta);
    const nextVotes: Record<string, string> = {};
    for (const entry of res.entries) {
      nextVotes[entry.candidate_id] = String(entry.votes);
    }
    setVoteInputs(nextVotes);
    setAdminNotes(res.submission.admin_notes ?? '');
  }, []);

  const fetchSubmissionDetail = useCallback(
    async (submissionId: string, overrideDistrictId?: string) => {
      setIsDetailLoading(true);
      try {
        const activeDistrict =
          overrideDistrictId !== undefined ? overrideDistrictId : districtFilterRef.current;
        const query = activeDistrict
          ? `?district_id=${encodeURIComponent(activeDistrict)}`
          : '';
        const res = await apiClient.get<SubmissionDetailResponse>(
          `/api/v1/admin/verifications/${encodeURIComponent(submissionId)}${query}`,
        );
        applyDetail(res);
      } catch (err) {
        if (handleAuthError(err)) return;
        setFeedback({
          variant: 'error',
          title: 'Gagal memuat detail pengajuan TPS',
          message: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengambil detail.',
        });
      } finally {
        setIsDetailLoading(false);
      }
    },
    [applyDetail, handleAuthError],
  );

  const checkForNewPendingSubmissions = useCallback(
    async (triggerToast: boolean, overrideDistrictId?: string) => {
      try {
        const activeDistrict =
          overrideDistrictId !== undefined ? overrideDistrictId : districtFilterRef.current;
        const params = new URLSearchParams({
          status: 'MENUNGGU_VERIFIKASI',
          sort: 'newest_first',
          limit: '50',
        });
        if (activeDistrict) {
          params.set('district_id', activeDistrict);
        }

        const pendingRes = await apiClient.get<ListVerificationsResponse>(
          `/api/v1/admin/verifications?${params.toString()}`,
        );
        setMeta(pendingRes.meta);
        setGlobalMeta(pendingRes.global_meta);
        if (pendingRes.districts.length > 0) {
          setDistricts(pendingRes.districts);
        }
        const currentIds = new Set(pendingRes.items.map((item) => item.submission_id));

        if (knownPendingIdsRef.current === null) {
          knownPendingIdsRef.current = currentIds;
          return;
        }

        if (triggerToast) {
          const newlyArrived = pendingRes.items.find(
            (item) => !knownPendingIdsRef.current?.has(item.submission_id),
          );
          if (newlyArrived) {
            setIncomingNotice({
              id: `${newlyArrived.submission_id}-${newlyArrived.updated_at}`,
              submissionId: newlyArrived.submission_id,
              villageName: newlyArrived.village_name,
              districtName: newlyArrived.district_name,
              tpsNumber: newlyArrived.tps_number,
              operatorName: newlyArrived.operator_name_snapshot,
              submittedAt: newlyArrived.submitted_at,
            });
            if (soundEnabledRef.current) {
              playVerificationChime();
            }
          }
        }

        knownPendingIdsRef.current = currentIds;
      } catch {
        // Abaikan error sementara saat polling background
      }
    },
    [],
  );

  const fetchQueue = useCallback(
    async (opts?: { silent?: boolean; autoSelectId?: string | null }) => {
      if (!opts?.silent) setIsQueueLoading(true);
      try {
        const params = new URLSearchParams({
          status: statusFilter,
          sort: sortOrder,
          page: String(page),
          limit: '20',
        });
        if (districtFilter) {
          params.set('district_id', districtFilter);
        }
        const res = await apiClient.get<ListVerificationsResponse>(
          `/api/v1/admin/verifications?${params.toString()}`,
        );
        setQueueData(res);
        setMeta(res.meta);
        setGlobalMeta(res.global_meta);
        if (res.districts.length > 0) {
          setDistricts(res.districts);
        }

        const targetId = opts?.autoSelectId !== undefined ? opts.autoSelectId : selectedIdRef.current;
        if (targetId) {
          const stillInList = res.items.some((item) => item.submission_id === targetId);
          if (stillInList) {
            await fetchSubmissionDetail(targetId, districtFilter);
          } else if (res.items.length > 0 && opts?.autoSelectId !== undefined) {
            const firstId = res.items[0].submission_id;
            setSelectedId(firstId);
            await fetchSubmissionDetail(firstId, districtFilter);
          }
        } else if (res.items.length > 0) {
          const firstId = res.items[0].submission_id;
          setSelectedId(firstId);
          await fetchSubmissionDetail(firstId, districtFilter);
        } else {
          setSelectedId(null);
          setDetail(null);
        }
      } catch (err) {
        if (handleAuthError(err)) return;
        if (!opts?.silent) {
          setFeedback({
            variant: 'error',
            title: 'Gagal memuat antrean verifikasi',
            message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
          });
        }
      } finally {
        if (!opts?.silent) setIsQueueLoading(false);
      }
    },
    [districtFilter, fetchSubmissionDetail, handleAuthError, page, sortOrder, statusFilter],
  );

  const fetchMonitoring = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setIsMonitoringLoading(true);
      try {
        const params = new URLSearchParams({
          category: monitoringCategory,
        });
        if (monitoringDistrictId) params.set('district_id', monitoringDistrictId);
        if (monitoringSearch.trim()) params.set('search', monitoringSearch.trim());

        const res = await apiClient.get<MonitoringVillagesResponse>(
          `/api/v1/admin/monitoring/villages?${params.toString()}`,
        );
        setMonitoringData(res);
      } catch (err) {
        if (handleAuthError(err)) return;
        if (!opts?.silent) {
          setFeedback({
            variant: 'error',
            title: 'Gagal memuat matriks monitoring desa',
            message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
          });
        }
      } finally {
        if (!opts?.silent) setIsMonitoringLoading(false);
      }
    },
    [handleAuthError, monitoringCategory, monitoringDistrictId, monitoringSearch],
  );

  const fetchCloseRaces = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setIsCloseRacesLoading(true);
      try {
        const res = await apiClient.get<CloseRacesResponse>(
          '/api/v1/admin/monitoring/close-races',
        );
        setCloseRacesData(res);
      } catch (err) {
        if (handleAuthError(err)) return;
        if (!opts?.silent) {
          setFeedback({
            variant: 'error',
            title: 'Gagal memuat data selisih suara',
            message: err instanceof Error ? err.message : 'Terjadi kesalahan.',
          });
        }
      } finally {
        if (!opts?.silent) setIsCloseRacesLoading(false);
      }
    },
    [handleAuthError],
  );

  // Inisialisasi sesi Admin + preferensi suara & kecamatan + baseline antrean pending
  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const storedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
        const storedDistrict = window.localStorage.getItem(VERIF_DISTRICT_STORAGE_KEY) ?? '';

        const session = await apiClient.get<SessionSnapshot>('/api/v1/auth/session');
        if (!active) return;
        if (!session.admin) {
          router.replace('/admin/login');
          return;
        }
        if (storedSound !== null) {
          setSoundEnabled(storedSound !== 'false');
        }
        if (storedDistrict) {
          setDistrictFilter(storedDistrict);
          districtFilterRef.current = storedDistrict;
        }
        setAdminName(session.admin.full_name);
        await Promise.all([
          checkForNewPendingSubmissions(false, storedDistrict),
          fetchCloseRaces({ silent: true }),
        ]);
      } catch (err) {
        if (active) handleAuthError(err);
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [checkForNewPendingSubmissions, fetchCloseRaces, handleAuthError, router]);

  // Muat ulang antrean setiap filter/sort/page berubah
  useEffect(() => {
    let active = true;
    async function load() {
      if (!active) return;
      await fetchQueue();
    }
    void load();
    return () => {
      active = false;
    };
  }, [fetchQueue]);

  // Muat matriks saat tab Monitoring aktif atau filter matriks berubah
  useEffect(() => {
    if (activeTab !== 'monitoring') return;
    let active = true;
    async function load() {
      if (!active) return;
      await fetchMonitoring();
    }
    void load();
    return () => {
      active = false;
    };
  }, [activeTab, fetchMonitoring]);

  // Muat ulang pemantauan selisih tipis saat tab Selisih Tipis dibuka
  useEffect(() => {
    if (activeTab !== 'close_races') return;
    let active = true;
    async function load() {
      if (!active) return;
      await fetchCloseRaces();
    }
    void load();
    return () => {
      active = false;
    };
  }, [activeTab, fetchCloseRaces]);

  // Mesin Live Sync: Supabase Realtime + Polling Fallback 15 detik + Visibility Sync
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel('admin-tps-submissions-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tps_submissions' },
        () => {
          void checkForNewPendingSubmissions(true);
          void fetchQueue({ silent: true });
          if (activeTabRef.current === 'monitoring') {
            void fetchMonitoring({ silent: true });
          } else if (activeTabRef.current === 'close_races') {
            void fetchCloseRaces({ silent: true });
          }
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeState('CONNECTED');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtimeState('POLLING');
        }
      });

    const intervalId = window.setInterval(() => {
      if (document.hidden) return;
      void checkForNewPendingSubmissions(true);
      void fetchQueue({ silent: true });
      if (activeTabRef.current === 'monitoring') {
        void fetchMonitoring({ silent: true });
      } else if (activeTabRef.current === 'close_races') {
        void fetchCloseRaces({ silent: true });
      }
    }, 15_000);

    const handleVisibility = () => {
      if (!document.hidden) {
        void checkForNewPendingSubmissions(true);
        void fetchQueue({ silent: true });
        if (activeTabRef.current === 'monitoring') {
          void fetchMonitoring({ silent: true });
        } else if (activeTabRef.current === 'close_races') {
          void fetchCloseRaces({ silent: true });
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      void supabase.removeChannel(channel);
    };
  }, [checkForNewPendingSubmissions, fetchCloseRaces, fetchMonitoring, fetchQueue]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
    if (next) {
      playVerificationChime();
    }
  };

  const hasVoteEdits = useMemo(() => {
    if (!detail) return false;
    return detail.entries.some(
      (entry) => parseVoteInt(voteInputs[entry.candidate_id]) !== entry.votes,
    );
  }, [detail, voteInputs]);

  const liveTotalVotes = useMemo(() => {
    if (!detail) return 0;
    return detail.entries.reduce(
      (sum, entry) => sum + parseVoteInt(voteInputs[entry.candidate_id]),
      0,
    );
  }, [detail, voteInputs]);

  const handleSelectSubmission = async (submissionId: string) => {
    setActiveTab('inbox');
    setSelectedId(submissionId);
    setFeedback(null);
    await fetchSubmissionDetail(submissionId);
  };

  const handleOpenFromNotification = async (submissionId: string) => {
    setIncomingNotice(null);
    setStatusFilter('MENUNGGU_VERIFIKASI');
    setPage(1);
    setActiveTab('inbox');
    setSelectedId(submissionId);
    await fetchSubmissionDetail(submissionId);
  };

  const handleDistrictFilterChange = (nextDistrictId: string) => {
    setDistrictFilter(nextDistrictId);
    districtFilterRef.current = nextDistrictId;
    window.localStorage.setItem(VERIF_DISTRICT_STORAGE_KEY, nextDistrictId);
    knownPendingIdsRef.current = null;
    setPage(1);
    setSelectedId(null);
    setFeedback(null);
    void checkForNewPendingSubmissions(false, nextDistrictId);
  };

  const handleApproveAndNext = async () => {
    if (!detail) return;
    setIsApproving(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<ApproveResponse>(
        `/api/v1/admin/verifications/${encodeURIComponent(detail.submission.id)}/approve`,
        {
          admin_notes: adminNotes.trim() || null,
          district_id: districtFilter || null,
        },
      );

      setMeta(res.meta);
      setGlobalMeta(res.global_meta);
      knownPendingIdsRef.current?.delete(detail.submission.id);

      setFeedback({
        variant: 'success',
        title: `Desa ${detail.village.name} — TPS ${detail.submission.tps_number} terverifikasi`,
        message: res.next_submission_id
          ? 'Otomatis membuka pengajuan berikutnya dalam antrean FIFO.'
          : 'Antrean FIFO verifikasi saat ini sudah kosong.',
      });

      if (res.next_submission_id) {
        setSelectedId(res.next_submission_id);
        await fetchQueue({ silent: true, autoSelectId: res.next_submission_id });
      } else {
        setSelectedId(null);
        setDetail(null);
        await fetchQueue({ autoSelectId: null });
      }
      void fetchCloseRaces({ silent: true });
    } catch (err) {
      if (handleAuthError(err)) return;
      setFeedback({
        variant: 'error',
        title: 'Gagal menyetujui TPS',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan saat verifikasi.',
      });
    } finally {
      setIsApproving(false);
    }
  };

  const handleOpenReopenModal = () => {
    setReopenReason(adminNotes.trim());
    setReopenError(null);
    setShowReopenModal(true);
  };

  const handleReopenToDraft = async () => {
    if (!detail) return;
    const trimmedReason = reopenReason.trim();
    if (trimmedReason.length < 5) {
      setReopenError('Tuliskan alasan perbaikan minimal 5 karakter agar Operator tahu bagian yang harus diperbaiki.');
      return;
    }

    setIsReopening(true);
    setReopenError(null);
    setFeedback(null);
    try {
      const res = await apiClient.post<ApproveResponse>(
        `/api/v1/admin/verifications/${encodeURIComponent(detail.submission.id)}/reopen`,
        {
          admin_notes: trimmedReason,
          district_id: districtFilter || null,
        },
      );

      setMeta(res.meta);
      setGlobalMeta(res.global_meta);
      knownPendingIdsRef.current?.delete(detail.submission.id);
      setShowReopenModal(false);
      setReopenReason('');

      setFeedback({
        variant: 'info',
        title: `Desa ${detail.village.name} — TPS ${detail.submission.tps_number} dikembalikan ke Draft`,
        message: res.next_submission_id
          ? 'Operator kini dapat memperbaiki data/foto C1. Otomatis membuka antrean FIFO berikutnya.'
          : 'Operator kini dapat memperbaiki data/foto C1. Antrean FIFO verifikasi saat ini kosong.',
      });

      if (res.next_submission_id) {
        setSelectedId(res.next_submission_id);
        await fetchQueue({ silent: true, autoSelectId: res.next_submission_id });
      } else {
        setSelectedId(null);
        setDetail(null);
        await fetchQueue({ autoSelectId: null });
      }
      void fetchCloseRaces({ silent: true });
    } catch (err) {
      if (handleAuthError(err)) return;
      setReopenError(
        err instanceof Error ? err.message : 'Gagal mengembalikan TPS ke status Draft.',
      );
    } finally {
      setIsReopening(false);
    }
  };

  const handleSaveCorrection = async (approveImmediately: boolean) => {
    if (!detail) return;
    setIsCorrecting(true);
    setFeedback(null);
    try {
      const entries = detail.entries.map((entry) => ({
        candidate_id: entry.candidate_id,
        votes: parseVoteInt(voteInputs[entry.candidate_id]),
      }));

      const res = await apiClient.patch<CorrectResponse>(
        `/api/v1/admin/verifications/${encodeURIComponent(detail.submission.id)}/correct`,
        {
          entries,
          admin_notes: adminNotes.trim() || null,
          approve_immediately: approveImmediately,
          district_id: districtFilter || null,
        },
      );

      setMeta(res.meta);
      setGlobalMeta(res.global_meta);
      if (approveImmediately) {
        knownPendingIdsRef.current?.delete(detail.submission.id);
      }

      setFeedback({
        variant: 'success',
        title: approveImmediately
          ? `Koreksi Desa ${detail.village.name} — TPS ${detail.submission.tps_number} disimpan & diverifikasi`
          : `Koreksi Desa ${detail.village.name} — TPS ${detail.submission.tps_number} disimpan`,
        message:
          approveImmediately && res.next_submission_id
            ? 'Otomatis melanjutkan ke TPS berikutnya di antrean FIFO.'
            : undefined,
      });

      if (approveImmediately && res.next_submission_id && statusFilter === 'MENUNGGU_VERIFIKASI') {
        setSelectedId(res.next_submission_id);
        await fetchQueue({ silent: true, autoSelectId: res.next_submission_id });
      } else if (approveImmediately && statusFilter === 'MENUNGGU_VERIFIKASI') {
        setSelectedId(null);
        setDetail(null);
        await fetchQueue({ autoSelectId: null });
      } else {
        await Promise.all([
          fetchSubmissionDetail(detail.submission.id),
          fetchQueue({ silent: true }),
        ]);
      }
      void fetchCloseRaces({ silent: true });
    } catch (err) {
      if (handleAuthError(err)) return;
      setFeedback({
        variant: 'error',
        title: 'Gagal menyimpan koreksi Admin',
        message: err instanceof Error ? err.message : 'Periksa angka suara dan coba lagi.',
      });
    } finally {
      setIsCorrecting(false);
    }
  };

  const handleReplaceC1File = async (file: File) => {
    if (!detail) return;
    setIsReplacingC1(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('file', file, file.name);
      if (adminNotes.trim()) {
        formData.append('admin_notes', adminNotes.trim());
      }
      if (districtFilter) {
        formData.append('district_id', districtFilter);
      }

      await apiClient.upload<CorrectResponse>(
        `/api/v1/admin/verifications/${encodeURIComponent(detail.submission.id)}/correct`,
        formData,
        'PATCH',
      );

      setFeedback({
        variant: 'success',
        title: 'Foto Form C1 berhasil diganti',
        message: 'Foto C1 baru telah disanitasi dan ditautkan ke data TPS.',
      });
      await Promise.all([
        fetchSubmissionDetail(detail.submission.id),
        fetchQueue({ silent: true }),
      ]);
    } catch (err) {
      if (handleAuthError(err)) return;
      setFeedback({
        variant: 'error',
        title: 'Gagal mengganti foto Form C1',
        message: err instanceof Error ? err.message : 'Pastikan gambar valid (maks. 5 MB).',
      });
    } finally {
      setIsReplacingC1(false);
    }
  };

  const statusTabs: Array<{ id: StatusFilter; label: string; count?: number }> = [
    { id: 'MENUNGGU_VERIFIKASI', label: 'Menunggu', count: meta.pending_count },
    { id: 'TERVERIFIKASI', label: 'Terverifikasi', count: meta.verified_count },
    { id: 'DRAFT', label: 'Draft', count: meta.draft_count },
    { id: 'ALL', label: 'Semua' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <AdminNav pendingCount={globalMeta.pending_count} adminName={adminName} />

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-5">
        {/* Bar Kontrol Tab Utama + Status Live + Tombol Suara */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition',
                activeTab === 'inbox'
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-slate-100 text-[#475569] hover:text-[#0F172A]',
              )}
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span>Antrean Verifikasi</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums',
                  activeTab === 'inbox'
                    ? 'bg-white text-[#0F766E]'
                    : 'bg-[#DBEAFE] text-[#1D4ED8]',
                )}
              >
                {districtFilter ? meta.pending_count : globalMeta.pending_count}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('monitoring')}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition',
                activeTab === 'monitoring'
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-slate-100 text-[#475569] hover:text-[#0F172A]',
              )}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Monitoring 77 Desa</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('close_races')}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition',
                activeTab === 'close_races'
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-slate-100 text-[#475569] hover:text-[#0F172A]',
              )}
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Selisih Tipis (≤10)</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums',
                  activeTab === 'close_races'
                    ? 'bg-white text-[#0F766E]'
                    : (closeRacesData?.summary.close_total ?? 0) > 0
                      ? 'bg-[#FEE2E2] text-[#B91C1C]'
                      : 'bg-slate-200 text-[#475569]',
                )}
              >
                {closeRacesData?.summary.close_total ?? 0}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={realtimeState === 'CONNECTED' ? 'valid' : 'neutral'}>
              <Radio
                className={cn(
                  'h-3 w-3',
                  realtimeState === 'CONNECTED' && 'animate-pulse',
                )}
                aria-hidden="true"
              />
              <span>
                {realtimeState === 'CONNECTED' ? 'Live (Realtime + 15d)' : 'Sinkronisasi 15 detik'}
              </span>
            </Badge>

            <Button type="button" variant="outline" size="sm" onClick={toggleSound}>
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
              <span>Suara: {soundEnabled ? 'Aktif' : 'Mati'}</span>
            </Button>
          </div>
        </div>

        {feedback && (
          <ToastBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        {/* TAB 1: ANTREAN VERIFIKASI FIFO & WORKSPACE PEMERIKSAAN C1 */}
        {activeTab === 'inbox' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Panel Kiri: Daftar Antrean FIFO */}
            <Card className="lg:col-span-4">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">Daftar Antrean TPS</CardTitle>
                    <CardDescription>
                      Urutan {sortOrder === 'oldest_first' ? 'FIFO (terlama masuk)' : 'terbaru'}
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void fetchQueue()}
                    aria-label="Segarkan antrean verifikasi"
                  >
                    <RefreshCw
                      className={cn('h-4 w-4', isQueueLoading && 'animate-spin')}
                      aria-hidden="true"
                    />
                  </Button>
                </div>

                {/* Filter Kecamatan untuk Pembagian Tugas Verifikator */}
                <div>
                  <label
                    htmlFor="verif-district-filter"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#475569]"
                  >
                    Filter Wilayah Kecamatan
                  </label>
                  <select
                    id="verif-district-filter"
                    value={districtFilter}
                    onChange={(e) => handleDistrictFilterChange(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    <option value="">Semua Kecamatan ({globalMeta.pending_count} antrean)</option>
                    {districts.map((dist) => (
                      <option key={dist.id} value={dist.id}>
                        Kec. {dist.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filter Status */}
                <div className="grid grid-cols-2 gap-1.5">
                  {statusTabs.map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setStatusFilter(tab.id);
                          setPage(1);
                          setSelectedId(null);
                        }}
                        className={cn(
                          'flex min-h-[38px] items-center justify-between rounded-lg border px-2.5 text-xs font-semibold transition',
                          active
                            ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                            : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50',
                        )}
                      >
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                          <span className="font-bold tabular-nums">{tab.count}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Sort Toggle */}
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSortOrder('oldest_first');
                      setPage(1);
                    }}
                    className={cn(
                      'flex-1 min-h-[34px] rounded-lg border px-2 text-xs font-semibold',
                      sortOrder === 'oldest_first'
                        ? 'border-slate-800 bg-slate-800 text-white'
                        : 'border-slate-200 bg-white text-[#475569]',
                    )}
                  >
                    FIFO (Terlama)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSortOrder('newest_first');
                      setPage(1);
                    }}
                    className={cn(
                      'flex-1 min-h-[34px] rounded-lg border px-2 text-xs font-semibold',
                      sortOrder === 'newest_first'
                        ? 'border-slate-800 bg-slate-800 text-white'
                        : 'border-slate-200 bg-white text-[#475569]',
                    )}
                  >
                    Terbaru Masuk
                  </button>
                </div>
              </CardHeader>

              <CardContent className="space-y-2.5">
                {isQueueLoading && !queueData ? (
                  <div className="space-y-2">
                    <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                  </div>
                ) : queueData && queueData.items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
                    <CheckCircle2
                      className="mx-auto h-7 w-7 text-[#15803D]"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-xs font-semibold text-[#0F172A]">
                      Tidak ada TPS pada filter ini.
                    </p>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      Data baru dari operator akan muncul otomatis di sini secara live.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="max-h-[580px] space-y-2 overflow-y-auto pr-0.5">
                      {(queueData?.items ?? []).map((item, idx) => {
                        const isSelected = selectedId === item.submission_id;
                        return (
                          <button
                            key={item.submission_id}
                            type="button"
                            onClick={() => void handleSelectSubmission(item.submission_id)}
                            className={cn(
                              'w-full rounded-xl border p-3 text-left transition',
                              isSelected
                                ? 'border-[#0F766E] bg-teal-50/70 ring-1 ring-[#0F766E]'
                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-[#0F172A]">
                                  {(page - 1) * 20 + idx + 1}. {item.village_name} — TPS{' '}
                                  {item.tps_number}
                                </p>
                                <p className="text-xs text-[#475569]">Kec. {item.district_name}</p>
                              </div>
                              <StatusBadge status={item.status} compact />
                            </div>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#475569]">
                              <span>{item.operator_name_snapshot}</span>
                              <span className="font-bold text-[#0F172A] tabular-nums">
                                {formatNumberID(item.total_votes)} suara
                              </span>
                            </div>
                            {item.submitted_at && (
                              <p className="mt-1 text-[11px] text-slate-500">
                                Masuk: {formatDateWita(item.submitted_at)}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {queueData && queueData.pagination.total_pages > 1 && (
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={page <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                          Sebelumnya
                        </Button>
                        <span className="font-semibold text-[#475569] tabular-nums">
                          Hal. {queueData.pagination.page} / {queueData.pagination.total_pages}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={page >= queueData.pagination.total_pages}
                          onClick={() => setPage((p) => p + 1)}
                        >
                          Berikutnya
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Panel Kanan: Workspace Viewer C1 & Input Verifikasi/Koreksi */}
            <div className="lg:col-span-8">
              {!selectedId ? (
                <Card>
                  <CardContent className="flex min-h-[340px] flex-col items-center justify-center py-12 text-center">
                    <ClipboardCheck
                      className="h-10 w-10 text-slate-300"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-bold text-[#0F172A]">
                      Pilih TPS dari antrean di sebelah kiri
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-[#475569]">
                      Atau buka tab <strong>Monitoring 77 Desa</strong> untuk melihat kotak status
                      TPS seluruh desa dan membuka berkas TPS tertentu secara langsung.
                    </p>
                  </CardContent>
                </Card>
              ) : isDetailLoading && !detail ? (
                <Card>
                  <CardContent className="flex min-h-[340px] flex-col items-center justify-center py-12">
                    <Loader2
                      className="h-8 w-8 animate-spin text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-xs text-[#475569]">
                      Memuat foto C1 &amp; rincian suara TPS...
                    </p>
                  </CardContent>
                </Card>
              ) : (
                detail && (
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <CardTitle>
                                Desa {detail.village.name} — TPS {detail.submission.tps_number}
                              </CardTitle>
                              <StatusBadge status={detail.submission.status} />
                              {detail.submission.is_corrected_by_admin && (
                                <Badge variant="draft">Dikoreksi Admin</Badge>
                              )}
                            </div>
                            <CardDescription className="mt-1">
                              Kec. {detail.village.district_name} • Operator:{' '}
                              {detail.submission.operator_name_snapshot} • Submit:{' '}
                              {formatDateWita(detail.submission.submitted_at)}
                            </CardDescription>
                          </div>

                          {detail.next_submission_id && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                detail.next_submission_id &&
                                void handleSelectSubmission(detail.next_submission_id)
                              }
                            >
                              <span>Lewati ke Berikutnya</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                        {/* Kiri: Viewer Foto Form C1 */}
                        <div className="xl:col-span-6">
                          <C1Viewer
                            imageUrl={detail.submission.c1_signed_url}
                            uploadedAt={detail.submission.c1_uploaded_at}
                            title={`Form C1 Desa ${detail.village.name} TPS ${detail.submission.tps_number}`}
                            onRefreshUrl={() =>
                              void fetchSubmissionDetail(detail.submission.id)
                            }
                            onReplaceFile={handleReplaceC1File}
                            isReplacing={isReplacingC1}
                          />
                        </div>

                        {/* Kanan: Angka Suara & Aksi Verifikasi / Koreksi */}
                        <div className="flex flex-col justify-between gap-4 xl:col-span-6">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-bold text-[#0F172A]">
                                Perolehan Suara per Calon
                              </h3>
                              {hasVoteEdits && (
                                <Badge variant="draft">Angka sedang diedit</Badge>
                              )}
                            </div>

                            <div className="space-y-2.5">
                              {detail.entries.map((entry) => {
                                const currentVal = parseVoteInt(voteInputs[entry.candidate_id]);
                                const edited = currentVal !== entry.votes;
                                return (
                                  <div
                                    key={entry.candidate_id}
                                    className={cn(
                                      'flex items-center justify-between gap-3 rounded-xl border p-3',
                                      edited
                                        ? 'border-amber-300 bg-amber-50/70'
                                        : 'border-slate-200 bg-slate-50/70',
                                    )}
                                  >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-xs font-bold text-white tabular-nums">
                                        {entry.ballot_number}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-[#0F172A]">
                                          {entry.full_name}
                                        </p>
                                        {edited && (
                                          <p className="text-[11px] font-medium text-[#B45309]">
                                            Sebelumnya: {formatNumberID(entry.votes)}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      pattern="[0-9]*"
                                      aria-label={`Suara ${entry.full_name}`}
                                      value={voteInputs[entry.candidate_id] ?? '0'}
                                      onChange={(e) =>
                                        setVoteInputs((prev) => ({
                                          ...prev,
                                          [entry.candidate_id]: sanitizeDigits(e.target.value),
                                        }))
                                      }
                                      className="min-h-[44px] w-28 shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-right text-base font-extrabold text-[#0F172A] tabular-nums focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                                    />
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5">
                              <span className="text-xs font-bold text-[#0F766E]">
                                Total Suara TPS {detail.submission.tps_number}
                              </span>
                              <span className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                                {formatNumberID(liveTotalVotes)}
                              </span>
                            </div>

                            <div>
                              <label
                                htmlFor="admin-notes"
                                className="mb-1 block text-xs font-semibold text-[#475569]"
                              >
                                Catatan Admin (opsional)
                              </label>
                              <textarea
                                id="admin-notes"
                                rows={2}
                                maxLength={500}
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                placeholder="Contoh: Angka sesuai Form C1 / Koreksi angka No. 2 sesuai C1"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                              />
                            </div>
                          </div>

                          {/* Tombol Aksi Verifikasi & Auto-Next */}
                          <div className="space-y-2 border-t border-slate-100 pt-3">
                            {detail.submission.status === 'MENUNGGU_VERIFIKASI' && !hasVoteEdits ? (
                              <Button
                                type="button"
                                variant="primary"
                                size="lg"
                                fullWidth
                                isLoading={isApproving}
                                disabled={isCorrecting || isReplacingC1}
                                onClick={() => void handleApproveAndNext()}
                              >
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {detail.next_submission_id
                                    ? 'Setujui & Lanjut TPS Berikutnya'
                                    : 'Setujui & Verifikasi TPS'}
                                </span>
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="primary"
                                size="lg"
                                fullWidth
                                isLoading={isCorrecting}
                                disabled={isApproving || isReplacingC1}
                                onClick={() => void handleSaveCorrection(true)}
                              >
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {detail.submission.status === 'TERVERIFIKASI'
                                    ? 'Simpan Koreksi & Pertahankan Valid'
                                    : detail.next_submission_id
                                      ? 'Simpan Koreksi, Verifikasi & Lanjut'
                                      : 'Simpan Koreksi & Verifikasi'}
                                </span>
                              </Button>
                            )}

                            {(hasVoteEdits || detail.submission.status !== 'TERVERIFIKASI') && (
                              <Button
                                type="button"
                                variant="outline"
                                fullWidth
                                isLoading={isCorrecting}
                                disabled={isApproving || isReplacingC1 || isReopening}
                                onClick={() => void handleSaveCorrection(false)}
                              >
                                <Save className="h-4 w-4" aria-hidden="true" />
                                <span>Simpan Koreksi Saja (Tanpa Verifikasi Akhir)</span>
                              </Button>
                            )}

                            {detail.submission.status === 'MENUNGGU_VERIFIKASI' && (
                              <Button
                                type="button"
                                variant="outline"
                                fullWidth
                                disabled={isApproving || isCorrecting || isReplacingC1 || isReopening}
                                onClick={handleOpenReopenModal}
                                className="border-amber-300 text-amber-800 hover:bg-amber-50"
                              >
                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                <span>Kembalikan ke Draft (Minta Operator Perbaiki)</span>
                              </Button>
                            )}

                            {detail.submission.status === 'TERVERIFIKASI' && (
                              <p className="text-center text-xs font-medium text-[#15803D]">
                                Diverifikasi oleh {detail.submission.verified_by_name ?? 'Admin'} pada{' '}
                                {formatDateWita(detail.submission.verified_at)}.
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Riwayat Audit TPS */}
                    {detail.audit_logs.length > 0 && (
                      <Card>
                        <CardHeader className="py-3">
                          <CardTitle className="text-sm">Riwayat Audit TPS Ini</CardTitle>
                        </CardHeader>
                        <CardContent className="py-3">
                          <div className="divide-y divide-slate-100 text-xs">
                            {detail.audit_logs.map((log) => (
                              <div
                                key={log.id}
                                className="flex flex-wrap items-center justify-between gap-2 py-1.5"
                              >
                                <div>
                                  <span className="font-bold text-[#0F172A]">{log.action}</span>
                                  <span className="text-[#475569]">
                                    {' '}
                                    • {log.actor_type} ({log.actor_name})
                                  </span>
                                </div>
                                <span className="text-slate-500">
                                  {formatDateWita(log.created_at)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PAPAN MONITORING MATRIKS 77 DESA */}
        {activeTab === 'monitoring' && (
          <MonitoringMatrix
            data={monitoringData}
            isLoading={isMonitoringLoading}
            category={monitoringCategory}
            districtId={monitoringDistrictId}
            search={monitoringSearch}
            onCategoryChange={setMonitoringCategory}
            onDistrictChange={setMonitoringDistrictId}
            onSearchChange={setMonitoringSearch}
            onRefresh={() => void fetchMonitoring()}
            onOpenSubmission={(submissionId) => void handleSelectSubmission(submissionId)}
          />
        )}

        {/* TAB 3: PEMANTAUAN SELISIH SUARA TIPIS (<= 10 SUARA / POTENSI GUGATAN) */}
        {activeTab === 'close_races' && (
          <CloseRaceTable
            data={closeRacesData}
            isLoading={isCloseRacesLoading}
            onRefresh={() => void fetchCloseRaces()}
            onInspectInMonitoring={(villageName, distId) => {
              setMonitoringDistrictId(distId);
              setMonitoringSearch(villageName);
              setMonitoringCategory('ALL');
              setActiveTab('monitoring');
            }}
          />
        )}
      </main>

      <VerificationToast
        notice={incomingNotice}
        onOpen={(submissionId) => void handleOpenFromNotification(submissionId)}
        onDismiss={() => setIncomingNotice(null)}
      />

      <Modal
        open={showReopenModal}
        title={
          detail
            ? `Kembalikan TPS ${detail.submission.tps_number} (${detail.village.name}) ke Draft?`
            : 'Kembalikan TPS ke Draft?'
        }
        description="Status TPS akan kembali menjadi Draft sehingga Operator wajib memperbaiki angka atau foto Form C1 lalu mengirim ulang (Submit Final)."
        onClose={() => !isReopening && setShowReopenModal(false)}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setShowReopenModal(false)}
              disabled={isReopening}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleReopenToDraft()}
              isLoading={isReopening}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Kembalikan ke Draft &amp; Lanjut
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {reopenError && (
            <ToastBanner
              variant="error"
              title="Alasan Diperlukan"
              message={reopenError}
              onDismiss={() => setReopenError(null)}
            />
          )}

          <div>
            <p className="mb-1.5 text-xs font-semibold text-[#475569]">Pilih Alasan Cepat:</p>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Foto Form C1 buram / tidak terbaca',
                'Foto Form C1 terpotong / salah lembar',
                'Angka perolehan suara tidak sesuai Form C1',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReopenReason(preset)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-slate-100"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="reopen-reason-input"
              className="mb-1.5 block text-sm font-medium text-[#0F172A]"
            >
              Catatan Perbaikan untuk Operator <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="reopen-reason-input"
              rows={3}
              maxLength={500}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Contoh: Foto Form C1 terlalu buram pada bagian suara calon no. 2, silakan foto ulang yang jelas."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]" aria-hidden="true" />
          <p className="mt-3 text-sm text-[#475569]">Memuat dasbor verifikasi Admin...</p>
        </div>
      }
    >
      <AdminVerificationContent />
    </Suspense>
  );
}
