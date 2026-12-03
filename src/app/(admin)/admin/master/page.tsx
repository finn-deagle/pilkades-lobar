'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Pencil, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react';
import { AdminNav } from '@/components/shared/AdminNav';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import type { CandidateRow, DistrictRow, VillageRow } from '@/shared/types/database';
import { ApiClientError, apiClient } from '@/shared/utils/api-client';

interface VillageItem extends VillageRow {
  district_name: string;
  candidate_count: number;
}

interface VillagesResponse {
  districts: DistrictRow[];
  villages: VillageItem[];
}

export default function AdminMasterPage() {
  const router = useRouter();

  const [districts, setDistricts] = useState<DistrictRow[]>([]);
  const [villages, setVillages] = useState<VillageItem[]>([]);
  const [selectedVillageId, setSelectedVillageId] = useState<string>('');
  const [candidates, setCandidates] = useState<CandidateRow[]>([]);

  const [filterDistrictId, setFilterDistrictId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [isLoadingVillages, setIsLoadingVillages] = useState(true);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  // Modal Tambah/Edit Desa
  const [villageModalMode, setVillageModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingVillage, setEditingVillage] = useState<VillageItem | null>(null);
  const [villageFormDistrictId, setVillageFormDistrictId] = useState('');
  const [villageFormName, setVillageFormName] = useState('');
  const [villageFormTps, setVillageFormTps] = useState('5');

  // Modal Tambah/Edit Calon
  const [candidateModalMode, setCandidateModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<CandidateRow | null>(null);
  const [candBallotNumber, setCandBallotNumber] = useState('1');
  const [candFullName, setCandFullName] = useState('');
  const [candIsActive, setCandIsActive] = useState(true);

  // Modal Hapus Calon
  const [deletingCandidate, setDeletingCandidate] = useState<CandidateRow | null>(null);

  useEffect(() => {
    let active = true;
    async function initMaster() {
      try {
        const res = await apiClient.get<VillagesResponse>('/api/v1/admin/villages');
        if (!active) return;
        setDistricts(res.districts);
        setVillages(res.villages);
        if (res.villages.length > 0) {
          setSelectedVillageId(res.villages[0].id);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          router.replace('/admin/login');
          return;
        }
        setFeedback({
          variant: 'error',
          title: 'Gagal Memuat Master Data',
          message: err instanceof ApiClientError ? err.message : 'Tidak dapat menghubungi server.',
        });
      } finally {
        if (active) setIsLoadingVillages(false);
      }
    }
    void initMaster();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!selectedVillageId) return;
    let active = true;

    async function loadCandidates() {
      try {
        const rows = await apiClient.get<CandidateRow[]>(
          `/api/v1/admin/candidates?village_id=${encodeURIComponent(selectedVillageId)}`,
        );
        if (!active) return;
        setCandidates(rows);
      } catch (err) {
        if (!active) return;
        setFeedback({
          variant: 'error',
          title: 'Gagal Memuat Calon',
          message: err instanceof ApiClientError ? err.message : 'Gagal memuat daftar calon.',
        });
      } finally {
        if (active) setIsLoadingCandidates(false);
      }
    }

    void loadCandidates();
    return () => {
      active = false;
    };
  }, [selectedVillageId]);

  const filteredVillages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return villages.filter((v) => {
      if (filterDistrictId && v.district_id !== filterDistrictId) return false;
      if (q && !v.name.toLowerCase().includes(q) && !v.district_name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [villages, filterDistrictId, searchQuery]);

  const selectedVillage = useMemo(
    () => villages.find((v) => v.id === selectedVillageId) ?? null,
    [villages, selectedVillageId],
  );

  async function refreshVillages(selectId?: string) {
    const res = await apiClient.get<VillagesResponse>('/api/v1/admin/villages');
    setDistricts(res.districts);
    setVillages(res.villages);
    if (selectId) {
      setSelectedVillageId(selectId);
    }
  }

  async function refreshCandidates(villageId: string) {
    setIsLoadingCandidates(true);
    try {
      const rows = await apiClient.get<CandidateRow[]>(
        `/api/v1/admin/candidates?village_id=${encodeURIComponent(villageId)}`,
      );
      setCandidates(rows);
    } finally {
      setIsLoadingCandidates(false);
    }
  }

  function handleSelectVillage(villageId: string) {
    if (villageId === selectedVillageId) return;
    setIsLoadingCandidates(true);
    setSelectedVillageId(villageId);
  }

  function openCreateVillageModal() {
    setVillageModalMode('create');
    setEditingVillage(null);
    setVillageFormDistrictId(districts[0]?.id ?? '');
    setVillageFormName('');
    setVillageFormTps('5');
  }

  function openEditVillageModal(village: VillageItem) {
    setVillageModalMode('edit');
    setEditingVillage(village);
    setVillageFormDistrictId(village.district_id);
    setVillageFormName(village.name);
    setVillageFormTps(String(village.tps_count));
  }

  async function handleSubmitVillage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const tpsNum = Number.parseInt(villageFormTps, 10);
    if (!Number.isInteger(tpsNum) || tpsNum < 1 || tpsNum > 15) {
      setFeedback({
        variant: 'error',
        title: 'Jumlah TPS Tidak Valid',
        message: 'Jumlah TPS harus berupa angka antara 1 sampai 15.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (villageModalMode === 'create') {
        const created = await apiClient.post<VillageRow>('/api/v1/admin/villages', {
          district_id: villageFormDistrictId,
          name: villageFormName.trim(),
          tps_count: tpsNum,
        });
        await refreshVillages(created.id);
        setFeedback({
          variant: 'success',
          title: 'Desa Ditambahkan',
          message: `Desa ${created.name} (${created.tps_count} TPS) berhasil ditambahkan.`,
        });
      } else if (villageModalMode === 'edit' && editingVillage) {
        const updated = await apiClient.patch<VillageRow>(
          `/api/v1/admin/villages/${editingVillage.id}`,
          {
            name: villageFormName.trim(),
            tps_count: tpsNum,
          },
        );
        await refreshVillages(updated.id);
        setFeedback({
          variant: 'success',
          title: 'Desa Diperbarui',
          message: `Desa ${updated.name} kini memiliki ${updated.tps_count} TPS resmi.`,
        });
      }
      setVillageModalMode(null);
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menyimpan Desa',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function openCreateCandidateModal() {
    if (!selectedVillage) return;
    const nextBallot =
      candidates.length > 0 ? Math.max(...candidates.map((c) => c.ballot_number)) + 1 : 1;
    setCandidateModalMode('create');
    setEditingCandidate(null);
    setCandBallotNumber(String(nextBallot));
    setCandFullName('');
    setCandIsActive(true);
  }

  function openEditCandidateModal(candidate: CandidateRow) {
    setCandidateModalMode('edit');
    setEditingCandidate(candidate);
    setCandBallotNumber(String(candidate.ballot_number));
    setCandFullName(candidate.full_name);
    setCandIsActive(candidate.is_active);
  }

  async function handleSubmitCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedVillage) return;

    const ballotNum = Number.parseInt(candBallotNumber, 10);
    if (!Number.isInteger(ballotNum) || ballotNum < 1) {
      setFeedback({
        variant: 'error',
        title: 'Nomor Urut Tidak Valid',
        message: 'Nomor urut calon minimal 1.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (candidateModalMode === 'create') {
        await apiClient.post<CandidateRow>('/api/v1/admin/candidates', {
          village_id: selectedVillage.id,
          ballot_number: ballotNum,
          full_name: candFullName.trim(),
          is_active: candIsActive,
        });
        setFeedback({
          variant: 'success',
          title: 'Calon Ditambahkan',
          message: `Calon #${ballotNum} (${candFullName.trim()}) berhasil disimpan.`,
        });
      } else if (candidateModalMode === 'edit' && editingCandidate) {
        await apiClient.patch<CandidateRow>(`/api/v1/admin/candidates/${editingCandidate.id}`, {
          ballot_number: ballotNum,
          full_name: candFullName.trim(),
          is_active: candIsActive,
        });
        setFeedback({
          variant: 'success',
          title: 'Data Calon Diperbarui',
          message: `Calon #${ballotNum} (${candFullName.trim()}) berhasil diperbarui.`,
        });
      }
      setCandidateModalMode(null);
      await Promise.all([refreshCandidates(selectedVillage.id), refreshVillages(selectedVillage.id)]);
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menyimpan Calon',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDeleteCandidate() {
    if (!deletingCandidate || !selectedVillage) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiClient.delete(`/api/v1/admin/candidates/${deletingCandidate.id}`);
      setFeedback({
        variant: 'success',
        title: 'Calon Dihapus',
        message: `${deletingCandidate.full_name} telah dihapus dari daftar calon.`,
      });
      setDeletingCandidate(null);
      await Promise.all([refreshCandidates(selectedVillage.id), refreshVillages(selectedVillage.id)]);
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Gagal Menghapus Calon',
        message: err instanceof ApiClientError ? err.message : 'Terjadi kesalahan sistem.',
      });
      setDeletingCandidate(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminNav />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
              Master Desa, Jumlah TPS &amp; Calon
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Atur jumlah TPS per desa (1–15) serta kelola daftar calon kepala desa beserta nomor
              urutnya.
            </p>
          </div>
          <Button onClick={openCreateVillageModal} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Desa
          </Button>
        </div>

        {feedback && (
          <ToastBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Kolom Kiri: Daftar 77 Desa */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <CardTitle>Daftar Desa ({filteredVillages.length})</CardTitle>
                </div>
              </div>
              <div className="mt-3 space-y-2.5">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    placeholder="Cari nama desa atau kecamatan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </div>
                <select
                  aria-label="Filter Kecamatan"
                  value={filterDistrictId}
                  onChange={(e) => setFilterDistrictId(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                >
                  <option value="">Semua Kecamatan ({districts.length})</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      Kec. {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </CardHeader>

            <CardContent className="max-h-[540px] space-y-2 overflow-y-auto p-3 sm:p-4">
              {isLoadingVillages ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : filteredVillages.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#475569]">
                  Tidak ada desa yang cocok dengan pencarian.
                </p>
              ) : (
                filteredVillages.map((v) => {
                  const isSelected = v.id === selectedVillageId;
                  return (
                    <div
                      key={v.id}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-xl border p-3 transition',
                        isSelected
                          ? 'border-[#0F766E] bg-teal-50/70 ring-1 ring-[#0F766E]'
                          : 'border-slate-200 bg-white hover:bg-slate-50',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectVillage(v.id)}
                        className="flex-1 text-left"
                      >
                        <p className="text-sm font-bold text-[#0F172A]">{v.name}</p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          Kec. {v.district_name} · {v.candidate_count} Calon
                        </p>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="neutral" className="tabular-nums">
                          {v.tps_count} TPS
                        </Badge>
                        <button
                          type="button"
                          onClick={() => openEditVillageModal(v)}
                          aria-label={`Edit desa ${v.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Kolom Kanan: Daftar Calon Desa Terpilih */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                    <CardTitle>
                      {selectedVillage ? `Calon Desa ${selectedVillage.name}` : 'Daftar Calon'}
                    </CardTitle>
                  </div>
                  <CardDescription>
                    {selectedVillage
                      ? `Kecamatan ${selectedVillage.district_name} · ${selectedVillage.tps_count} TPS Aktif`
                      : 'Pilih salah satu desa di sebelah kiri untuk mengelola calonnya.'}
                  </CardDescription>
                </div>
                {selectedVillage && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditVillageModal(selectedVillage)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Atur TPS
                    </Button>
                    <Button size="sm" onClick={openCreateCandidateModal}>
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Tambah Calon
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent>
              {!selectedVillage ? (
                <p className="py-10 text-center text-sm text-[#475569]">
                  Belum ada desa yang dipilih.
                </p>
              ) : isLoadingCandidates ? (
                <div className="space-y-2.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : candidates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                  <p className="text-sm text-[#475569]">
                    Belum ada calon kepala desa terdaftar untuk desa ini.
                  </p>
                  <Button className="mt-3" size="sm" onClick={openCreateCandidateModal}>
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Tambah Calon Pertama
                  </Button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {candidates.map((cand) => (
                    <div
                      key={cand.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-sm font-bold text-white tabular-nums">
                          {cand.ballot_number}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#0F172A]">{cand.full_name}</p>
                          <div className="mt-1">
                            <Badge variant={cand.is_active ? 'valid' : 'neutral'}>
                              {cand.is_active ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditCandidateModal(cand)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingCandidate(cand)}
                          aria-label={`Hapus ${cand.full_name}`}
                          className="text-[#B91C1C] hover:bg-red-50 hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Modal Tambah / Edit Desa */}
      <Modal
        open={villageModalMode !== null}
        title={villageModalMode === 'create' ? 'Tambah Desa Baru' : 'Edit Desa & Jumlah TPS'}
        description="Jumlah TPS per desa dibatasi antara 1 sampai 15 TPS."
        onClose={() => !isSubmitting && setVillageModalMode(null)}
      >
        <form onSubmit={handleSubmitVillage} className="space-y-4">
          {villageModalMode === 'create' && (
            <div className="space-y-1.5">
              <label htmlFor="village-district" className="block text-sm font-medium text-[#0F172A]">
                Kecamatan
              </label>
              <select
                id="village-district"
                value={villageFormDistrictId}
                onChange={(e) => setVillageFormDistrictId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-[#0F172A] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100"
                required
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Input
            label="Nama Desa"
            value={villageFormName}
            onChange={(e) => setVillageFormName(e.target.value)}
            placeholder="Contoh: Lingsar"
            required
          />

          <Input
            label="Jumlah TPS Resmi (1–15)"
            type="number"
            inputMode="numeric"
            min={1}
            max={15}
            value={villageFormTps}
            onChange={(e) => setVillageFormTps(e.target.value)}
            helperText="Operator hanya dapat memilih TPS 1 sampai jumlah TPS yang ditetapkan."
            required
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setVillageModalMode(null)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Simpan Desa
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah / Edit Calon */}
      <Modal
        open={candidateModalMode !== null}
        title={candidateModalMode === 'create' ? 'Tambah Calon Kepala Desa' : 'Edit Data Calon'}
        description={selectedVillage ? `Desa ${selectedVillage.name}` : undefined}
        onClose={() => !isSubmitting && setCandidateModalMode(null)}
      >
        <form onSubmit={handleSubmitCandidate} className="space-y-4">
          <Input
            label="Nomor Urut"
            type="number"
            inputMode="numeric"
            min={1}
            max={50}
            value={candBallotNumber}
            onChange={(e) => setCandBallotNumber(e.target.value)}
            required
          />

          <Input
            label="Nama Lengkap Calon"
            value={candFullName}
            onChange={(e) => setCandFullName(e.target.value)}
            placeholder="Nama lengkap beserta gelar"
            required
          />

          <label className="flex min-h-[40px] items-center gap-2.5 text-sm font-medium text-[#0F172A]">
            <input
              type="checkbox"
              checked={candIsActive}
              onChange={(e) => setCandIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#0F766E]"
            />
            Calon berstatus aktif dalam pemilihan
          </label>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setCandidateModalMode(null)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Simpan Calon
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Hapus Calon */}
      <Modal
        open={deletingCandidate !== null}
        title="Hapus Calon?"
        description="Calon yang sudah memiliki data suara di TPS tidak dapat dihapus."
        onClose={() => !isSubmitting && setDeletingCandidate(null)}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeletingCandidate(null)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDeleteCandidate}
              isLoading={isSubmitting}
            >
              Ya, Hapus Calon
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#475569]">
          Anda yakin ingin menghapus calon nomor urut{' '}
          <strong className="text-[#0F172A]">#{deletingCandidate?.ballot_number}</strong> (
          <strong className="text-[#0F172A]">{deletingCandidate?.full_name}</strong>)?
        </p>
      </Modal>
    </div>
  );
}
