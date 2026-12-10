'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  KeyRound,
  Link2,
  LockOpen,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { AdminNav } from '@/components/shared/AdminNav';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import type { GeneratedTpsCredential } from '@/modules/operators/operator-generator';
import type { PublicOperator } from '@/modules/operators/operators.repository';
import type { VillageRow } from '@/shared/types/database';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';
import { formatDateWita } from '@/shared/utils/formatters';

interface VillageOption extends VillageRow {
  district_name: string;
}

interface VillagesResponse {
  villages: VillageOption[];
}

interface OperatorMutationResponse {
  operator: PublicOperator;
  one_time_credentials: {
    magic_token: string | null;
  };
}

interface GenerateVillageResponse {
  village_id: string;
  village_name: string;
  tps_count: number;
  created_count: number;
  skipped_count: number;
  credentials: GeneratedTpsCredential[];
}

type OperatorSecurityFilter = 'ALL' | 'SPAM_LOCKED' | 'LOCKED';

const OPERATORS_PER_PAGE = 25;

function generateSixDigitPin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function AdminOperatorsPage() {
  const router = useRouter();

  const [operators, setOperators] = useState<PublicOperator[]>([]);
  const [villages, setVillages] = useState<VillageOption[]>([]);
  const [filterVillageId, setFilterVillageId] = useState('');
  const [statusFilter, setStatusFilter] = useState<OperatorSecurityFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  // Modal Tambah / Edit Operator
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingOp, setEditingOp] = useState<PublicOperator | null>(null);
  const [fullName, setFullName] = useState('');
  const [assignmentMode, setAssignmentMode] = useState<'SINGLE_OR_GLOBAL' | 'MULTI_VILLAGES'>(
    'SINGLE_OR_GLOBAL',
  );
  const [villageId, setVillageId] = useState('');
  const [assignedVillageIds, setAssignedVillageIds] = useState<string[]>([]);
  const [multiVillageSearch, setMultiVillageSearch] = useState('');
  const [tpsNumber, setTpsNumber] = useState('');
  const [operatorCode, setOperatorCode] = useState('');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [generateMagicLink, setGenerateMagicLink] = useState(true);

  // Modal Generate Akun TPS per Desa
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generateVillageId, setGenerateVillageId] = useState('');
  const [generatedResult, setGeneratedResult] = useState<GenerateVillageResponse | null>(null);

  // Modal Rotasi Kredensial
  const [rotatingOp, setRotatingOp] = useState<PublicOperator | null>(null);
  const [rotPin, setRotPin] = useState('');
  const [rotPassword, setRotPassword] = useState('');
  const [rotMagicLink, setRotMagicLink] = useState(false);
  const [rotRevokeSessions, setRotRevokeSessions] = useState(true);

  // Modal One-Time Magic Link
  const [oneTimeLinkInfo, setOneTimeLinkInfo] = useState<{
    operatorName: string;
    magicUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Modal Hapus Operator
  const [deletingOp, setDeletingOp] = useState<PublicOperator | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [ops, villagesRes] = await Promise.all([
          apiClient.get<PublicOperator[]>('/api/v1/admin/operators'),
          apiClient.get<VillagesResponse>('/api/v1/admin/villages'),
        ]);
        if (!active) return;
        setOperators(ops);
        setVillages(villagesRes.villages);
        if (villagesRes.villages.length > 0) {
          setGenerateVillageId(villagesRes.villages[0].id);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          router.replace('/admin/login');
          return;
        }
        setFeedback({
          variant: 'error',
          title: 'Gagal Memuat Data Operator',
          message: err instanceof ApiClientError ? err.message : 'Tidak dapat menghubungi server.',
        });
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [router]);

  async function refreshOperators() {
    const ops = await apiClient.get<PublicOperator[]>('/api/v1/admin/operators');
    setOperators(ops);
  }

  const selectedFormVillage = useMemo(
    () => villages.find((v) => v.id === villageId) ?? null,
    [villages, villageId],
  );

  const securityCounts = useMemo(() => {
    let spamLocked = 0;
    let locked = 0;
    for (const op of operators) {
      if (op.spam_locked_at !== null) spamLocked += 1;
      if (op.locked_until !== null) locked += 1;
    }
    return { spamLocked, locked };
  }, [operators]);

  const filteredOperators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return operators.filter((op) => {
      if (
        filterVillageId === '__GLOBAL__' &&
        (op.village_id !== null || (op.assigned_village_ids?.length ?? 0) > 0)
      ) {
        return false;
      }
      if (
        filterVillageId &&
        filterVillageId !== '__GLOBAL__' &&
        op.village_id !== filterVillageId &&
        !(op.assigned_village_ids ?? []).includes(filterVillageId)
      ) {
        return false;
      }
      if (statusFilter === 'SPAM_LOCKED' && op.spam_locked_at === null) return false;
      if (statusFilter === 'LOCKED' && op.locked_until === null) return false;
      if (!q) return true;
      const tpsLabel = op.tps_number ? `tps ${op.tps_number}` : '';
      const multiVillageMatch = (op.assigned_villages ?? []).some((v) =>
        v.name.toLowerCase().includes(q),
      );
      return (
        op.full_name.toLowerCase().includes(q) ||
        (op.operator_code?.toLowerCase().includes(q) ?? false) ||
        (op.username?.toLowerCase().includes(q) ?? false) ||
        (op.village_name?.toLowerCase().includes(q) ?? false) ||
        multiVillageMatch ||
        tpsLabel.includes(q)
      );
    });
  }, [operators, filterVillageId, statusFilter, searchQuery]);

  const filteredModalVillages = useMemo(() => {
    const q = multiVillageSearch.trim().toLowerCase();
    if (!q) return villages;
    return villages.filter(
      (v) => v.name.toLowerCase().includes(q) || v.district_name.toLowerCase().includes(q),
    );
  }, [villages, multiVillageSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredOperators.length / OPERATORS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * OPERATORS_PER_PAGE;
  const paginatedOperators = useMemo(
    () => filteredOperators.slice(pageStartIndex, pageStartIndex + OPERATORS_PER_PAGE),
    [filteredOperators, pageStartIndex],
  );

  function openCreateModal() {
    setFormMode('create');
    setEditingOp(null);
    setFullName('');
    setAssignmentMode('SINGLE_OR_GLOBAL');
    setVillageId(filterVillageId && filterVillageId !== '__GLOBAL__' ? filterVillageId : '');
    setAssignedVillageIds([]);
    setMultiVillageSearch('');
    setTpsNumber('');
    setOperatorCode('');
    setPin('');
    setUsername('');
    setPassword('');
    setGenerateMagicLink(true);
  }

  function openEditModal(op: PublicOperator) {
    setFormMode('edit');
    setEditingOp(op);
    setFullName(op.full_name);
    const hasMulti = (op.assigned_village_ids?.length ?? 0) > 0;
    setAssignmentMode(hasMulti ? 'MULTI_VILLAGES' : 'SINGLE_OR_GLOBAL');
    setVillageId(op.village_id ?? '');
    setAssignedVillageIds(op.assigned_village_ids ?? []);
    setMultiVillageSearch('');
    setTpsNumber(op.tps_number ? String(op.tps_number) : '');
    setOperatorCode(op.operator_code ?? '');
    setUsername(op.username ?? '');
    setPin('');
    setPassword('');
  }

  function openRotateModal(op: PublicOperator) {
    setRotatingOp(op);
    setRotPin('');
    setRotPassword('');
    setRotMagicLink(true);
    setRotRevokeSessions(true);
  }

  function showMagicLinkModal(operatorName: string, token: string) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    setCopied(false);
    setOneTimeLinkInfo({
      operatorName,
      magicUrl: `${origin}/operator/login?token=${encodeURIComponent(token)}`,
    });
  }

  async function handleCopyMagicUrl() {
    if (!oneTimeLinkInfo) return;
    try {
      await navigator.clipboard.writeText(oneTimeLinkInfo.magicUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmitOperator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (formMode === 'create') {
      if ((operatorCode.trim() && !pin.trim()) || (!operatorCode.trim() && pin.trim())) {
        setFeedback({
          variant: 'error',
          title: 'Input PIN Tidak Lengkap',
          message: 'Isi Kode Operator dan PIN 6 digit secara berpasangan (atau kosongkan keduanya).',
        });
        return;
      }
      if ((username.trim() && !password) || (!username.trim() && password)) {
        setFeedback({
          variant: 'error',
          title: 'Input Password Tidak Lengkap',
          message: 'Isi Username dan Password secara berpasangan (atau kosongkan keduanya).',
        });
        return;
      }
    }

    if (assignmentMode === 'MULTI_VILLAGES' && assignedVillageIds.length === 0) {
      setFeedback({
        variant: 'error',
        title: 'Pilih Desa Tugas',
        message: 'Pilih minimal 1 desa untuk mode Operator Multi-Desa (OPD).',
      });
      return;
    }

    const isMulti = assignmentMode === 'MULTI_VILLAGES';
    const parsedTps = !isMulti && villageId && tpsNumber ? Number.parseInt(tpsNumber, 10) : null;

    setIsSubmitting(true);
    try {
      if (formMode === 'create') {
        const res = await apiClient.post<OperatorMutationResponse>('/api/v1/admin/operators', {
          full_name: fullName.trim(),
          village_id: isMulti ? null : villageId || null,
          assigned_village_ids: isMulti ? assignedVillageIds : [],
          tps_number: parsedTps,
          operator_code: operatorCode.trim() ? operatorCode.trim().toUpperCase() : null,
          pin: pin.trim() || null,
          username: username.trim() ? username.trim().toLowerCase() : null,
          password: password || null,
          generate_magic_link: generateMagicLink,
        });
        setFormMode(null);
        await refreshOperators();
        setFeedback({
          variant: 'success',
          title: 'Operator Ditambahkan',
          message: `Akun ${res.operator.full_name} berhasil dibuat.`,
        });
        if (res.one_time_credentials.magic_token) {
          showMagicLinkModal(res.operator.full_name, res.one_time_credentials.magic_token);
        }
      } else if (formMode === 'edit' && editingOp) {
        const updated = await apiClient.patch<PublicOperator>(
          `/api/v1/admin/operators/${editingOp.id}`,
          {
            full_name: fullName.trim(),
            village_id: isMulti ? null : villageId || null,
            assigned_village_ids: isMulti ? assignedVillageIds : [],
            tps_number: parsedTps,
            operator_code: operatorCode.trim() ? operatorCode.trim().toUpperCase() : null,
            username: username.trim() ? username.trim().toLowerCase() : null,
          },
        );
        setFormMode(null);
        await refreshOperators();
        setFeedback({
          variant: 'success',
          title: 'Operator Diperbarui',
          message: `Data ${updated.full_name} berhasil disimpan.`,
        });
      }
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menyimpan Operator',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGenerateVillageOperators(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!generateVillageId) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<GenerateVillageResponse>(
        '/api/v1/admin/operators/generate-village',
        { village_id: generateVillageId },
      );
      setShowGenerateModal(false);
      setGeneratedResult(res);
      await refreshOperators();
      setFeedback({
        variant: 'success',
        title: 'Generate Akun TPS Selesai',
        message: `${res.created_count} akun TPS baru dibuat untuk Desa ${res.village_name} (${res.skipped_count} TPS sudah ada).`,
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Generate Akun TPS',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDownloadGeneratedCsv() {
    if (!generatedResult || generatedResult.credentials.length === 0) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const header = [
      'Kecamatan',
      'Desa',
      'TPS',
      'Nama Operator',
      'Kode Operator',
      'PIN',
      'Username',
      'Password',
      'Link Khusus',
    ].join(',');

    const rows = generatedResult.credentials.map((c) =>
      [
        escapeCsvCell(c.district_name),
        escapeCsvCell(c.village_name),
        escapeCsvCell(c.tps_number),
        escapeCsvCell(c.full_name),
        escapeCsvCell(c.operator_code),
        escapeCsvCell(c.pin),
        escapeCsvCell(c.username),
        escapeCsvCell(c.password),
        escapeCsvCell(`${origin}/operator/login?token=${c.magic_token}`),
      ].join(','),
    );

    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akun-operator-${generatedResult.village_name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmitRotate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rotatingOp) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const payload: {
        new_pin?: string;
        new_password?: string;
        rotate_magic_link?: boolean;
        revoke_sessions?: boolean;
      } = {};

      if (rotPin.trim()) payload.new_pin = rotPin.trim();
      if (rotPassword) payload.new_password = rotPassword;
      if (rotMagicLink) payload.rotate_magic_link = true;
      if (rotRevokeSessions) payload.revoke_sessions = true;

      const res = await apiClient.post<OperatorMutationResponse>(
        `/api/v1/admin/operators/${rotatingOp.id}/rotate-credentials`,
        payload,
      );
      setRotatingOp(null);
      await refreshOperators();
      setFeedback({
        variant: 'success',
        title: 'Kredensial Diperbarui',
        message: `Kredensial ${res.operator.full_name} berhasil dirotasi & sesi lama dicabut.`,
      });
      if (res.one_time_credentials.magic_token) {
        showMagicLinkModal(res.operator.full_name, res.one_time_credentials.magic_token);
      }
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Merotasi Kredensial',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleActive(op: PublicOperator) {
    setFeedback(null);
    try {
      await apiClient.patch<PublicOperator>(`/api/v1/admin/operators/${op.id}`, {
        is_active: !op.is_active,
      });
      await refreshOperators();
      setFeedback({
        variant: 'success',
        title: op.is_active ? 'Operator Dinonaktifkan' : 'Operator Diaktifkan',
        message: `Akses ${op.full_name} telah ${op.is_active ? 'dinonaktifkan' : 'diaktifkan kembali'}.`,
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Mengubah Status',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    }
  }

  async function handleUnlockOperator(op: PublicOperator) {
    setFeedback(null);
    try {
      await apiClient.patch<PublicOperator>(`/api/v1/admin/operators/${op.id}`, {
        unlock_account: true,
      });
      await refreshOperators();
      setFeedback({
        variant: 'success',
        title: 'Kunci Akun Dibuka',
        message: `Akun ${op.full_name} kini dapat mencoba masuk kembali.`,
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Membuka Kunci',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    }
  }

  async function handleConfirmDelete() {
    if (!deletingOp) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiClient.delete(`/api/v1/admin/operators/${deletingOp.id}`);
      setFeedback({
        variant: 'success',
        title: 'Operator Dihapus',
        message: `Akun ${deletingOp.full_name} berhasil dihapus.`,
      });
      setDeletingOp(null);
      await refreshOperators();
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menghapus Operator',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminNav />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
              Manajemen Akun &amp; Akses Operator TPS
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Kelola penugasan operator per TPS (1 akun per TPS) lengkap dengan PIN, Password, dan
              Link Khusus Ber-Token.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setShowGenerateModal(true)}>
              <Sparkles className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              Generate Akun TPS Desa
            </Button>
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Manual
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

        {securityCounts.spamLocked > 0 && (
          <ToastBanner
            variant="error"
            title={`Terdeteksi ${securityCounts.spamLocked} Akun Dibekukan Otomatis (Auto-Lock Spam)`}
            message="Terdapat akun operator yang mengirim request simpan draft atau unggah C1 berulang secara tidak wajar sehingga dinonaktifkan otomatis oleh sistem."
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setStatusFilter('SPAM_LOCKED');
                  setCurrentPage(1);
                }}
                className="border-red-300 bg-white text-[#B91C1C] hover:bg-red-50"
              >
                Lihat Akun Terkunci Spam
              </Button>
            }
          />
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <div>
                    <CardTitle>Daftar Operator ({filteredOperators.length})</CardTitle>
                    <CardDescription>
                      Filter berdasarkan desa, status sesi/keamanan, atau cari kode/nama operator TPS.
                    </CardDescription>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    aria-label="Filter Desa Operator"
                    value={filterVillageId}
                    onChange={(e) => {
                      setFilterVillageId(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="">Semua Desa ({operators.length} akun)</option>
                    <option value="__GLOBAL__">Lintas Desa / Demo</option>
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.tps_count} TPS)
                      </option>
                    ))}
                  </select>
                  <div className="relative w-full sm:w-64">
                    <Search
                      className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      placeholder="Cari nama, TPS, kode..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'ALL', label: `Semua (${operators.length})` },
                    {
                      id: 'SPAM_LOCKED',
                      label: `Auto-Lock Spam (${securityCounts.spamLocked})`,
                    },
                    { id: 'LOCKED', label: `Terkunci Brute-Force (${securityCounts.locked})` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(pill.id);
                      setCurrentPage(1);
                    }}
                    className={
                      statusFilter === pill.id
                        ? 'min-h-[36px] rounded-lg border border-[#0F766E] bg-[#0F766E] px-3 text-xs font-semibold text-white'
                        : 'min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#475569] hover:bg-slate-50'
                    }
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : filteredOperators.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm text-[#475569]">Belum ada data operator yang cocok.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3">
                  {paginatedOperators.map((op) => {
                  const isLocked = op.locked_until !== null;
                  const assignedList = op.assigned_villages ?? [];
                  const assignmentText =
                    assignedList.length > 0
                      ? `OPD Multi-Desa (${assignedList.length} desa): ${assignedList.map((v) => v.name).join(', ')}`
                      : op.village_name
                        ? op.tps_number
                          ? `Desa ${op.village_name} — TPS ${op.tps_number}`
                          : `Desa ${op.village_name} (Semua TPS)`
                        : 'Lintas Semua Desa';

                  return (
                    <div
                      key={op.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-base font-bold text-[#0F172A]">{op.full_name}</p>
                            <Badge variant={op.is_active ? 'valid' : 'locked'}>
                              {op.is_active ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                            {assignedList.length > 0 && (
                              <Badge variant="pending">OPD ({assignedList.length} Desa)</Badge>
                            )}
                            {op.spam_locked_at && <Badge variant="locked">Auto-Lock Spam</Badge>}
                            {isLocked && <Badge variant="locked">Terkunci Brute-Force</Badge>}
                          </div>

                          <p className="text-xs text-[#475569]">
                            Penugasan: <strong className="text-[#0F172A]">{assignmentText}</strong>
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            <Badge variant={op.has_pin ? 'pending' : 'neutral'}>
                              {op.has_pin ? `PIN (${op.operator_code ?? '-'})` : 'Tanpa PIN'}
                            </Badge>
                            <Badge variant={op.has_password ? 'pending' : 'neutral'}>
                              {op.has_password ? `User (${op.username ?? '-'})` : 'Tanpa Password'}
                            </Badge>
                            <Badge variant={op.has_magic_link ? 'pending' : 'neutral'}>
                              {op.has_magic_link ? 'Magic Link Aktif' : 'Tanpa Magic Link'}
                            </Badge>
                          </div>

                          <p className="text-xs text-[#475569]">
                            Login terakhir: {formatDateWita(op.last_login_at)}
                          </p>
                          {op.spam_locked_at && (
                            <p className="flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-[#B91C1C]">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                Dibekukan otomatis pada {formatDateWita(op.spam_locked_at)} —{' '}
                                {op.spam_lock_reason ?? 'Terdeteksi aktivitas spam/bot berlebih'}.
                                Konfirmasi operator TPS lalu klik <strong>Aktifkan</strong> atau{' '}
                                <strong>Rotasi / Link Baru</strong>.
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {isLocked && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUnlockOperator(op)}
                            >
                              <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              Buka Kunci
                            </Button>
                          )}
                          <Button variant="outline" size="sm" onClick={() => openRotateModal(op)}>
                            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                            Rotasi / Link Baru
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => openEditModal(op)}>
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            variant={op.is_active ? 'outline' : 'primary'}
                            size="sm"
                            onClick={() => handleToggleActive(op)}
                          >
                            {op.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingOp(op)}
                            aria-label={`Hapus ${op.full_name}`}
                            className="text-[#B91C1C] hover:bg-red-50 hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>

                {totalPages > 1 && (
                  <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">
                    <p className="text-xs text-[#475569] tabular-nums">
                      Menampilkan{' '}
                      <strong className="text-[#0F172A]">
                        {pageStartIndex + 1}–
                        {Math.min(pageStartIndex + OPERATORS_PER_PAGE, filteredOperators.length)}
                      </strong>{' '}
                      dari <strong className="text-[#0F172A]">{filteredOperators.length}</strong>{' '}
                      operator
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        Sebelumnya
                      </Button>
                      <span className="px-2 text-xs font-semibold text-[#0F172A] tabular-nums">
                        Halaman {safePage} / {totalPages}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Berikutnya
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Modal Tambah / Edit Operator */}
      <Modal
        open={formMode !== null}
        title={formMode === 'create' ? 'Tambah Operator TPS' : 'Edit Penugasan Operator'}
        description={
          formMode === 'create'
            ? 'Tugaskan operator ke 1 TPS spesifik atau lintas TPS sesuai kebutuhan.'
            : 'Untuk mengubah PIN, Password, atau Magic Link, gunakan tombol Rotasi Kredensial.'
        }
        onClose={() => !isSubmitting && setFormMode(null)}
      >
        <form onSubmit={handleSubmitOperator} className="space-y-3.5">
          <Input
            label="Nama Lengkap Operator"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Contoh: Operator Lingsar TPS 1"
            required
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-[#0F172A]">Cakupan Wilayah Tugas</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAssignmentMode('SINGLE_OR_GLOBAL')}
                className={
                  assignmentMode === 'SINGLE_OR_GLOBAL'
                    ? 'rounded-lg border border-[#0F766E] bg-teal-50 px-3 py-2 text-xs font-semibold text-[#0F766E]'
                    : 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50'
                }
              >
                1 TPS / 1 Desa / Semua Desa
              </button>
              <button
                type="button"
                onClick={() => setAssignmentMode('MULTI_VILLAGES')}
                className={
                  assignmentMode === 'MULTI_VILLAGES'
                    ? 'rounded-lg border border-[#0F766E] bg-teal-50 px-3 py-2 text-xs font-semibold text-[#0F766E]'
                    : 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50'
                }
              >
                Beberapa Desa (Operator OPD)
              </button>
            </div>
          </div>

          {assignmentMode === 'SINGLE_OR_GLOBAL' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="op-village" className="block text-sm font-medium text-[#0F172A]">
                  Desa Tugas
                </label>
                <select
                  id="op-village"
                  value={villageId}
                  onChange={(e) => {
                    setVillageId(e.target.value);
                    setTpsNumber('');
                  }}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                >
                  <option value="">Semua Desa (Lintas Wilayah)</option>
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.tps_count} TPS)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="op-tps" className="block text-sm font-medium text-[#0F172A]">
                  Nomor TPS
                </label>
                <select
                  id="op-tps"
                  value={tpsNumber}
                  disabled={!selectedFormVillage}
                  onChange={(e) => setTpsNumber(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100 disabled:bg-slate-100"
                >
                  <option value="">Semua TPS di desa ini</option>
                  {selectedFormVillage &&
                    Array.from({ length: selectedFormVillage.tps_count }, (_, idx) => idx + 1).map(
                      (num) => (
                        <option key={num} value={String(num)}>
                          TPS {num}
                        </option>
                      ),
                    )}
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Pilih Desa Tugas OPD ({assignedVillageIds.length} terpilih)
                </span>
                {assignedVillageIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAssignedVillageIds([])}
                    className="text-xs font-semibold text-[#B91C1C] hover:underline"
                  >
                    Kosongkan Pilihan
                  </button>
                )}
              </div>
              <input
                type="search"
                value={multiVillageSearch}
                onChange={(e) => setMultiVillageSearch(e.target.value)}
                placeholder="Cari nama desa atau kecamatan..."
                className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
              />
              <div className="grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredModalVillages.map((v) => {
                  const checked = assignedVillageIds.includes(v.id);
                  return (
                    <label
                      key={v.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs hover:bg-teal-50/40"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setAssignedVillageIds((prev) =>
                            prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id],
                          )
                        }
                        className="h-4 w-4 accent-[#0F766E]"
                      />
                      <span className="truncate font-medium text-[#0F172A]">
                        {v.name}{' '}
                        <span className="text-[#475569]">({v.district_name})</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Kode Operator (Mode PIN)"
              value={operatorCode}
              onChange={(e) => setOperatorCode(e.target.value.toUpperCase())}
              placeholder="OP-LINGSAR-01"
            />
            {formMode === 'create' && (
              <div className="space-y-1.5">
                <Input
                  label="PIN 6 Digit"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                />
                <button
                  type="button"
                  onClick={() => setPin(generateSixDigitPin())}
                  className="text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  Acak 6 Digit PIN
                </button>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Username (Mode Password)"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="tps1.lingsar"
            />
            {formMode === 'create' && (
              <Input
                label="Password (Min. 6 Karakter)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            )}
          </div>

          {formMode === 'create' && (
            <label className="flex min-h-[40px] items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-[#0F172A]">
              <input
                type="checkbox"
                checked={generateMagicLink}
                onChange={(e) => setGenerateMagicLink(e.target.checked)}
                className="h-4 w-4 accent-[#0F766E]"
              />
              Buat Link Khusus Ber-Token (Magic URL) otomatis
            </label>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setFormMode(null)} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Simpan Operator
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Generate Akun TPS Otomatis per Desa */}
      <Modal
        open={showGenerateModal}
        title="Generate Akun Operator per TPS"
        description="Membuat akun unik otomatis untuk seluruh TPS yang belum memiliki operator di desa terpilih."
        onClose={() => !isSubmitting && setShowGenerateModal(false)}
      >
        <form onSubmit={handleGenerateVillageOperators} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="gen-village" className="block text-sm font-medium text-[#0F172A]">
              Pilih Desa
            </label>
            <select
              id="gen-village"
              value={generateVillageId}
              onChange={(e) => setGenerateVillageId(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
              required
            >
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  Kec. {v.district_name} — {v.name} ({v.tps_count} TPS)
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-[#475569]">
            Setiap akun baru otomatis dilengkapi Kode+PIN, Username+Password, dan Link Khusus
            Ber-Token yang bisa langsung Anda unduh dalam format CSV.
          </p>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setShowGenerateModal(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Generate Sekarang
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Hasil Generate + Unduh CSV */}
      <Modal
        open={generatedResult !== null}
        title={`Hasil Generate — Desa ${generatedResult?.village_name ?? ''}`}
        description="Simpan/unduh file CSV sekarang karena PIN, Password, dan Magic Link tidak ditampilkan lagi setelah dialog ditutup."
        onClose={() => setGeneratedResult(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setGeneratedResult(null)}>
              Tutup
            </Button>
            {generatedResult && generatedResult.credentials.length > 0 && (
              <Button onClick={handleDownloadGeneratedCsv}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Unduh CSV Kredensial ({generatedResult.created_count} TPS)
              </Button>
            )}
          </>
        }
      >
        {generatedResult && (
          <div className="space-y-2 text-sm text-[#475569]">
            <p>
              Total TPS Desa: <strong className="text-[#0F172A]">{generatedResult.tps_count}</strong>
            </p>
            <p>
              Akun Baru Dibuat:{' '}
              <strong className="text-[#15803D]">{generatedResult.created_count}</strong>
            </p>
            <p>
              Sudah Ada (Dilewati):{' '}
              <strong className="text-[#0F172A]">{generatedResult.skipped_count}</strong>
            </p>
          </div>
        )}
      </Modal>

      {/* Modal Rotasi Kredensial */}
      <Modal
        open={rotatingOp !== null}
        title="Rotasi Kredensial & Cabut Sesi"
        description={rotatingOp ? `Operator: ${rotatingOp.full_name}` : undefined}
        onClose={() => !isSubmitting && setRotatingOp(null)}
      >
        <form onSubmit={handleSubmitRotate} className="space-y-3.5">
          <div className="space-y-1.5">
            <Input
              label="PIN Baru 6 Digit (Kosongkan jika tidak diubah)"
              inputMode="numeric"
              maxLength={6}
              value={rotPin}
              onChange={(e) => setRotPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
            />
            <button
              type="button"
              onClick={() => setRotPin(generateSixDigitPin())}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Acak 6 Digit PIN Baru
            </button>
          </div>

          <Input
            label="Password Baru (Kosongkan jika tidak diubah)"
            type="password"
            value={rotPassword}
            onChange={(e) => setRotPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
          />

          <label className="flex min-h-[40px] items-center gap-2.5 text-sm font-medium text-[#0F172A]">
            <input
              type="checkbox"
              checked={rotMagicLink}
              onChange={(e) => setRotMagicLink(e.target.checked)}
              className="h-4 w-4 accent-[#0F766E]"
            />
            Terbitkan Link Khusus Ber-Token (Magic URL) baru
          </label>

          <label className="flex min-h-[40px] items-center gap-2.5 text-sm font-medium text-[#0F172A]">
            <input
              type="checkbox"
              checked={rotRevokeSessions}
              onChange={(e) => setRotRevokeSessions(e.target.checked)}
              className="h-4 w-4 accent-[#0F766E]"
            />
            Cabut seluruh sesi login lama di perangkat HP
          </label>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setRotatingOp(null)} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Terapkan Rotasi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Tampil Sekali Link Khusus Ber-Token */}
      <Modal
        open={oneTimeLinkInfo !== null}
        title="Link Khusus Operator Siap Dibagikan"
        description="Salin tautan ini sekarang. Demi keamanan, token mentah tidak disimpan dan tidak dapat dilihat kembali setelah dialog ini ditutup."
        onClose={() => setOneTimeLinkInfo(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOneTimeLinkInfo(null)}>
              Tutup
            </Button>
            <Button onClick={handleCopyMagicUrl}>
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Tersalin!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Salin Link Khusus
                </>
              )}
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
            <Link2 className="h-4 w-4" aria-hidden="true" />
            Tautan akses untuk {oneTimeLinkInfo?.operatorName}
          </p>
          <div className="break-all rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-[#0F172A]">
            {oneTimeLinkInfo?.magicUrl}
          </div>
        </div>
      </Modal>

      {/* Modal Konfirmasi Hapus Operator */}
      <Modal
        open={deletingOp !== null}
        title="Hapus Akun Operator?"
        description="Data suara TPS yang pernah diinput operator ini tetap aman tersimpan di arsip."
        onClose={() => !isSubmitting && setDeletingOp(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingOp(null)} disabled={isSubmitting}>
              Batal
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} isLoading={isSubmitting}>
              Ya, Hapus Operator
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#475569]">
          Anda yakin ingin menghapus akun operator{' '}
          <strong className="text-[#0F172A]">{deletingOp?.full_name}</strong>?
        </p>
      </Modal>
    </div>
  );
}
