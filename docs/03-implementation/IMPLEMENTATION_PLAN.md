# Implementation Plan & Developer Playbook

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Dokumen Induk:** [ARCHITECTURE.md](../02-architecture/ARCHITECTURE.md) & [UI_UX_DESIGN.md](../02-architecture/UI_UX_DESIGN.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. STRATEGI IMPLEMENTASI UMUM & ESTIMASI TARGET PRESENTASI BESOK

### 1.1 Pendekatan Pengerjaan (Anti-Campur Modul)
Untuk menjamin proses pengerjaan cepat, mudah dipantau, dan bebas konflik saat commit:
1. **Prinsip 1 Task = 1 Modul = 1 Layer:** Setiap Task ID hanya menyentuh tepat **1 modul dan 1 lapisan** (*Database*, *Backend API*, atau *Frontend UI*). Tidak ada task yang menggabungkan beberapa modul sekaligus.
2. **Alur Urut (*Bottom-Up*):**
   - **Milestone 1 (Stage 4):** Setup baseline Next.js + Supabase + Vercel config, utilitas global, migrasi 3NF + RLS, dan seeding otomatis 77 desa & 300 calon dari `data/db_pilkades_2026.xlsx`.
   - **Milestone 2–5 (Stage 5):** Pembangunan modul bisnis lapis demi lapis (Backend API + Zod terlebih dahulu, diikuti Frontend UI *mobile-first*).
   - **Stage 6 & 7:** Verifikasi build, lint, audit keamanan, preview deploy Vercel, dan serah terima demo.

### 1.2 Lingkungan Kerja & Prasyarat Persiapan User
- **Runtime / Bahasa:** Node.js v20+ LTS, TypeScript 5, Next.js App Router
- **Package Manager:** `pnpm`
- **Database & Storage:** Supabase Cloud (`ap-southeast-1` / Singapura) atau Supabase CLI lokal
- **Hosting:** Vercel (Region `sin1`)
- **Prasyarat yang Perlu Disiapkan User sejak Awal Stage 4:**
  1. 1 proyek aktif di **Supabase Cloud** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `DIRECT_URL`).
  2. 1 akun Admin awal di **Supabase Auth** untuk login dasbor Admin saat presentasi.
  3. Akun **Vercel** tertaut ke repositori GitHub untuk preview/production deployment sebelum demo besok.

### 1.3 Perhitungan Estimasi Pengerjaan Hari Ini (Sprint 1 Hari)
Total pekerjaan dipecah menjadi **18 Task Atomik** dengan total waktu pengembangan teknis efektif **~4 jam 55 menit (295 menit)**, ditambah jeda commit & sinkronisasi User di GitHub Desktop (~35 menit) sehingga realistis tuntas malam ini dan siap dipresentasikan besok:

| Milestone | Fokus Pekerjaan | Jumlah Task | Estimasi Efektif | Target Selesai (WITA) |
|---|---|---|---|---|
| **M1 (Stage 4)** | Setup, Shared Utils, DB Schema + RLS, Seed 77 Desa & 300 Calon | 4 task (`001`–`004`) | 65 menit | 17:30 WITA |
| **M2 (Stage 5)** | Modul Auth (3 Mode + Admin) & Settings Jadwal WITA | 4 task (`010`–`013`) | 60 menit | 18:40 WITA |
| **M3 (Stage 5)** | Modul Master Desa/Calon & Manajemen Operator | 4 task (`020`–`023`) | 50 menit | 19:40 WITA |
| **M4 (Stage 5)** | Modul Input Live + Upload C1 & Inbox Verifikasi Live Admin | 4 task (`030`, `031`, `040`, `041`) | 85 menit | 21:15 WITA |
| **M5 (Stage 5)** | Modul Rekap Publik, Grafik & Pemenang 77 Desa | 2 task (`050`, `051`) | 35 menit | 22:00 WITA |
| **QA Cepat & Deploy** | Typecheck, Lint, Uji Alur End-to-End & Deploy Vercel `sin1` | Verifikasi akhir | ~30 menit | 22:30 WITA |

> **Catatan Kontingensi Jalur Kritis Presentasi:** Karena data 77 desa & 300 calon sudah masuk sejak `TSK-IMP-004` (Milestone 1), apabila waktu malam ini sangat terbatas, urutan prioritas demo yang paling krusial adalah **M1 $\to$ M2 $\to$ M4 $\to$ M5** terlebih dahulu, lalu melengkapi UI CRUD Master/Operator (M3) setelah jalur utama demo berjalan mulus.

---

## 2. GOLDEN CODE TEMPLATES & REUSABLE UTILITIES BLUEPRINT (KAMUS ACUAN PENGEMBANGAN)

> **Tujuan Bagian Ini:** Berfungsi sebagai kamus acuan teknis standar proyek. Jika di kemudian hari Anda ingin menambah modul atau halaman baru secara mandiri, salin pola baku di bawah ini agar struktur kode, validasi keamanan, dan format respon tetap seragam.

### 2.1 Cetak Biru Fungsi Utilitas Global (Reusable Utilities)
Seluruh utilitas bersama ditempatkan di `src/shared/utils/` dan `src/shared/types/`:

1. **`apiClient` (`src/shared/utils/api-client.ts`)**
   - Wrapper `fetch` terpusat untuk Client Components dengan `credentials: 'include'`.
   - Otomatis mengurai envelope standar `{ success, data, error }`, melempar `ApiError` terstruktur (menyertakan `code` seperti `SCHEDULE_LOCKED` atau `TPS_ALREADY_SUBMITTED`), dan menangani HTTP `401` secara seragam.
2. **`formatters` (`src/shared/utils/formatters.ts`)**
   - `formatNumberID(value: number)`: memformat angka suara dengan pemisah ribuan Indonesia (`1.100`).
   - `formatPercent(part: number, total: number)`: menghitung persentase suara aman terhadap pembagian nol (`0.0%`).
   - `formatDateWita(isoDate: string)`: memformat timestamp UTC dari database menjadi tampilan zona waktu `Asia/Makassar` (WITA).
3. **`imageCompress` (`src/shared/utils/image-compress.ts`)**
   - Mengubah ukuran foto kamera HP pada HTML `<canvas>` di sisi klien (lebar maksimal `1600px`, format JPEG kualitas `0.8`, target `< 1 MB`) sebelum dikirim ke `/api/v1/operator/tps/c1-upload`.
4. **`magicBytes` (`src/shared/utils/magic-bytes.ts`)**
   - Utilitas server-only untuk memvalidasi *header byte* biner file unggahan (`JPEG`: `FF D8 FF`, `PNG`: `89 50 4E 47`, `WebP`: `RIFF...WEBP`) guna menutup celah *arbitrary file upload*.
5. **`validators` (`src/shared/utils/validators.ts`)**
   - Skema Zod reusable: `uuidSchema`, `tpsNumberSchema` (`z.number().int().min(1).max(20)`), dan `votesSchema` (`z.number().int().min(0).max(100000)`).

---

### 2.2 Golden Code Template: Modul Backend Next.js + Supabase

Pola baku berlapis untuk 1 modul backend di `src/modules/[nama_modul]/` + `src/app/api/v1/.../route.ts`:

```typescript
// 1. DTO & Zod Strict Schema: src/modules/example/example.dto.ts
import { z } from 'zod';

export const CreateExampleSchema = z.object({
  village_id: z.string().uuid('ID desa tidak valid'),
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120),
}).strict();

export type CreateExampleDTO = z.infer<typeof CreateExampleSchema>;

// 2. Repository Layer: src/modules/example/example.repository.ts
import { createAdminClient } from '@/lib/supabase/admin';

export class ExampleRepository {
  async findByVillage(villageId: string) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('candidates')
      .select('id, ballot_number, full_name, is_active')
      .eq('village_id', villageId)
      .order('ballot_number', { ascending: true });

    if (error) throw error;
    return data ?? [];
  }
}

// 3. Service Layer: src/modules/example/example.service.ts
export class ExampleService {
  constructor(private readonly repo = new ExampleRepository()) {}

  async listCandidates(villageId: string) {
    return this.repo.findByVillage(villageId);
  }
}

// 4. Route Handler (Controller): src/app/api/v1/admin/example/route.ts
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth/guards';
import { CreateExampleSchema } from '@/modules/example/example.dto';
import { ExampleService } from '@/modules/example/example.service';

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const parsed = CreateExampleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message ?? 'Input tidak valid',
            details: parsed.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const service = new ExampleService();
    const data = await service.listCandidates(parsed.data.village_id);
    return NextResponse.json({ success: true, data, message: 'Berhasil diproses' }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Terjadi kesalahan sistem', details: [] } },
      { status: 500 }
    );
  }
}
```

---

### 2.3 Golden Code Template: Halaman Frontend Mobile-First

#### Pola A: Halaman Daftar / Monitoring (`src/app/(...)/page.tsx`)
```text
1. Siapkan state: items, isLoading, errorMessage, filter/search.
2. Saat mount atau filter berubah -> panggil apiClient.get('/api/v1/...').
3. Jika isLoading = true -> tampilkan Skeleton cards (tinggi konsisten agar bebas layout shift).
4. Jika errorMessage ada -> tampilkan banner error ramah + tombol "Muat Ulang".
5. Jika items kosong -> tampilkan EmptyState netral dengan keterangan jelas.
6. Jika items ada -> render kartu 1 kolom di layar HP (360px+) dan grid/tabel di desktop, lengkap dengan StatusBadge semantik.
```

#### Pola B: Halaman Form Input Mobile-First (`inputMode="numeric"` + Sticky Footer)
```text
1. Gunakan font minimal 16px (text-base) pada input agar iOS Safari tidak auto-zoom.
2. Gunakan inputMode="numeric" dan pattern="[0-9]*" untuk input suara calon.
3. Pisahkan aksi aman (Simpan Draft) dan aksi permanen (Submit Final) pada sticky footer berjarak sentuh >= 44px.
4. Sebelum Submit Final, tampilkan Modal Konfirmasi eksplisit.
5. Jika API mengembalikan error (misal jaringan putus), pertahankan state angka form dan tampilkan tombol Coba Lagi.
```

---

### 2.4 Panduan Menambah Fitur Baru Secara Mandiri (Self-Service Guide)
1. **Database:** Buat file migrasi SQL baru via `npx supabase migration new <nama_fitur>`, aktifkan `ENABLE ROW LEVEL SECURITY`, dan tambahkan indeks untuk setiap FK baru.
2. **Backend:** Buat folder `src/modules/<nama_fitur>/` berisi `<fitur>.dto.ts`, `<fitur>.repository.ts`, dan `<fitur>.service.ts` mengikuti Golden Template 2.2.
3. **API Route:** Buat `src/app/api/v1/.../route.ts`, pasang `requireAdminSession()` atau `requireOperatorSession()` + `Zod .strict()`.
4. **Frontend UI:** Buat halaman di `src/app/.../page.tsx` dengan layout *mobile-first* mengikuti Pola A/B di atas.

---

## 3. PEMBAGIAN TASK IMPLEMENTASI MODULAR (TASK BREAKDOWN)

> ⚠️ **ATURAN MUTLAK EKSEKUSI (SINGLE-TASK EXECUTION RULE):**  
> Setiap Task ID hanya mengerjakan **1 Modul & 1 Layer** (`Database` / `Backend API` / `Frontend UI`) dan ditautkan dengan tepat 1 **Target Git Commit**.  
> **Agent DILARANG mengeksekusi lebih dari 1 Task ID dalam 1 giliran.** Setelah 1 Task ID selesai diverifikasi (`npx tsc --noEmit` & `pnpm lint`), Agent wajib berhenti dan menunggu User melakukan commit di GitHub Desktop sebelum lanjut ke Task ID berikutnya.

### Milestone 1: Fondasi, Database & Seed 77 Desa (Stage 4 — ~65 Menit)
| Task ID | Modul & Layer | Est. | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `TSK-IMP-001` | **Setup & Config** (Scaffolding Next.js, Supabase, Vercel) | 15 mnt | `package.json`, `tsconfig.json`, `next.config.ts`, `vercel.json`, `.env.example`, `src/lib/supabase/*`, `src/app/layout.tsx`, `src/app/globals.css`, `CHANGELOG.md`, `AGENTS.md` | - | `chore(setup): scaffold nextjs app router with supabase and vercel sin1 config` | `pnpm build` & `pnpm lint` sukses 0 error; header `camera=(self)` aktif |
| `TSK-IMP-002` | **Shared Utilities & UI Primitives** (Fondasi Bersama) | 15 mnt | `src/shared/types/api.ts`, `src/shared/utils/{api-client,formatters,image-compress,magic-bytes,validators}.ts`, `src/lib/utils.ts`, `src/components/ui/{Button,Input,Card,Badge,Modal,Toast}.tsx` | `TSK-IMP-001` | `feat(shared): add core utilities, validators, image compressor, and ui primitives` | `npx tsc --noEmit` lolos 0 error; semua utilitas ter-export bersih |
| `TSK-IMP-003` | **Database Schema & RLS** (9 Tabel 3NF + 2 Views + Bucket) | 20 mnt | `supabase/migrations/20261203000001_initial_schema.sql`, `src/shared/types/database.ts` | `TSK-IMP-001` | `feat(db): create 3nf schema, recap views, indexes, rls policies, and c1 bucket` | Skema sukses diterapkan ke Supabase; RLS aktif di 9 tabel; semua FK terindeks |
| `TSK-IMP-004` | **Data Seeding** (77 Desa & 300 Calon dari Excel) | 15 mnt | `scripts/seed-pilkades.ts`, `package.json` (script `db:seed`) | `TSK-IMP-003` | `feat(db): add idempotent seed script for 77 villages and 300 candidates` | Script seed berjalan idempoten; DB berisi 77 desa, 300 calon, `system_settings` default |

### Milestone 2: Autentikasi Ganda & Pengaturan Jadwal WITA (Stage 5 — ~60 Menit)
| Task ID | Modul & Layer | Est. | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `TSK-IMP-010` | **Modul Auth & Audit** — Backend API | 20 mnt | `src/lib/auth/{operator-session,guards}.ts`, `src/modules/audit/audit.service.ts`, `src/modules/auth/*`, `src/app/api/v1/auth/**`, `src/middleware.ts` | `TSK-IMP-002`, `TSK-IMP-003` | `feat(auth): implement admin session, 3-mode operator auth, and wita schedule guards` | Login Admin & 3 mode Operator (`PIN`, `PASSWORD`, `MAGIC_LINK`) + lockout 5x gagal terverifikasi |
| `TSK-IMP-011` | **Modul Auth** — Frontend UI | 15 mnt | `src/app/(admin)/admin/login/page.tsx`, `src/app/(operator)/operator/login/page.tsx` | `TSK-IMP-010` | `feat(auth-ui): add admin login and adaptive 3-mode operator portal ui` | Form Operator otomatis beradaptasi sesuai `operator_auth_mode`; Magic Link auto-verifikasi |
| `TSK-IMP-012` | **Modul Settings** — Backend API | 10 mnt | `src/modules/settings/{settings.dto,settings.repository,settings.service}.ts`, `src/app/api/v1/admin/settings/**` | `TSK-IMP-010` | `feat(settings): implement election date, auth mode, and manual close api` | Admin dapat ubah tanggal WITA, mode akses, dan menutup pelaksanaan |
| `TSK-IMP-013` | **Modul Settings** — Frontend UI | 15 mnt | `src/app/(admin)/admin/settings/page.tsx`, `src/components/shared/AdminNav.tsx` | `TSK-IMP-012` | `feat(settings-ui): build admin system settings and election lock controls` | Status terbuka/terkunci WITA tampil akurat; konfirmasi ganda tutup pelaksanaan berjalan |

### Milestone 3: Master Data & Manajemen Operator (Stage 5 — ~50 Menit)
| Task ID | Modul & Layer | Est. | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `TSK-IMP-020` | **Modul Master Desa & Calon** — Backend API | 15 mnt | `src/modules/master/{master.dto,master.repository,master.service}.ts`, `src/app/api/v1/admin/villages/**`, `src/app/api/v1/admin/candidates/**` | `TSK-IMP-010` | `feat(master): implement villages, tps count (1-20), and candidates crud api` | Validasi `tps_count` 1–20 dan pencegahan nomor urut ganda per desa lolos |
| `TSK-IMP-021` | **Modul Master Desa & Calon** — Frontend UI | 15 mnt | `src/app/(admin)/admin/master/page.tsx` | `TSK-IMP-020` | `feat(master-ui): add admin master management page for villages and candidates` | Admin dapat cari desa, ubah jumlah TPS, dan tambah/edit calon per desa |
| `TSK-IMP-022` | **Modul Operators** — Backend API | 10 mnt | `src/modules/operators/{operators.dto,operators.repository,operators.service}.ts`, `src/app/api/v1/admin/operators/**` | `TSK-IMP-010` | `feat(operators): implement operator crud and credential rotation api` | Password & PIN ter-hash `bcrypt`, Magic Link ter-hash `SHA-256` & rotasi menaikkan `token_version` |
| `TSK-IMP-023` | **Modul Operators** — Frontend UI | 10 mnt | `src/app/(admin)/admin/operators/page.tsx` | `TSK-IMP-022` | `feat(operators-ui): build operator management and magic link copy screen` | Admin dapat membuat operator, menyalin PIN/Magic Link 1x, dan menonaktifkan akun |

### Milestone 4: Inti Lapangan — Input Live, Upload C1 & Verifikasi Live Admin (Stage 5 — ~85 Menit)
| Task ID | Modul & Layer | Est. | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `TSK-IMP-030` | **Modul Tally Operator** — Backend API | 25 mnt | `src/modules/tally/{tally.dto,tally.repository,tally.service,storage.service}.ts`, `src/app/api/v1/operator/**` | `TSK-IMP-010`, `TSK-IMP-012` | `feat(tally): implement live draft upsert, c1 magic-byte upload, and final submit lock` | Anti-duplikasi `(village_id, tps_number)`, validasi *magic bytes*, *re-encoding* `sharp` (anti-*polyglot*/*image bomb* + strip EXIF), *rate limit* 10x/10 menit, dan penguncian setelah submit final lolos |
| `TSK-IMP-031` | **Modul Tally Operator** — Frontend UI Mobile-First | 25 mnt | `src/app/(operator)/operator/page.tsx`, `src/components/shared/{TpsGrid,StatusBadge}.tsx` | `TSK-IMP-030`, `TSK-IMP-011` | `feat(tally-ui): build mobile-first operator tps selector, live input, and c1 upload` | Nyaman di layar 360px–375px; kompresi foto jalan; dialog konfirmasi mengunci TPS setelah submit |
| `TSK-IMP-040` | **Modul Verification & Monitoring Admin** — Backend API | 15 mnt | `src/modules/verification/{verification.dto,verification.repository,verification.service}.ts`, `src/app/api/v1/admin/verifications/**`, `src/app/api/v1/admin/monitoring/villages/route.ts` | `TSK-IMP-030` | `feat(verification): implement fifo verification queue, c1 correction, and 77-village monitoring api` | Antrean FIFO mengembalikan `next_submission_id` & `meta.pending_count`; monitoring mengembalikan 4 kategori + `tps_grid` |
| `TSK-IMP-041` | **Modul Verification & Monitoring Admin** — Frontend UI | 20 mnt | `src/app/(admin)/admin/page.tsx`, `src/components/shared/{C1Viewer,VerificationToast,MonitoringMatrix}.tsx` | `TSK-IMP-040`, `TSK-IMP-013` | `feat(verification-ui): build live verification inbox with auto-next, toast sound, and village matrix` | Realtime/polling 15s memicu toast & badge counter; zoom/rotate C1, koreksi suara, auto-next, dan filter matriks 77 desa berfungsi |

### Milestone 5: Rekapitulasi Publik, Grafik & Pemenang 77 Desa (Stage 5 — ~35 Menit)
| Task ID | Modul & Layer | Est. | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `TSK-IMP-050` | **Modul Recap Publik** — Backend API | 15 mnt | `src/modules/recap/{recap.repository,recap.service}.ts`, `src/app/api/v1/public/**` | `TSK-IMP-003`, `TSK-IMP-030` | `feat(recap): implement public summary, winners, and village breakdown api` | Memisahkan `verified_votes` vs `provisional_votes`; nol kebocoran kredensial/path C1 |
| `TSK-IMP-051` | **Modul Recap Publik** — Frontend UI Mobile-First | 20 mnt | `src/app/(public)/page.tsx`, `src/app/(public)/desa/[id]/page.tsx`, `src/components/shared/RecapChart.tsx` | `TSK-IMP-050`, `TSK-IMP-031` | `feat(recap-ui): build mobile-first public recap dashboard, charts, and village winner list` | Badge **Valid** vs **Sementara** tampil jelas di tabel & grafik; responsif penuh di HP & desktop |

---

## 4. CHECKPOINTS, ATURAN COMMIT & MANAJEMEN RISIKO SPRINT 1 HARI

- **Protokol 1 Task = 1 Commit = 1 Handoff:**
  1. Setiap Task ID adalah unit kerja atomik tunggal (hanya 1 modul & 1 layer).
  2. Setelah 1 Task ID selesai, Agent menjalankan `npx tsc --noEmit` dan `pnpm lint`, lalu menyajikan draf **Target Git Commit** persis sesuai tabel di atas.
  3. Agent **WAJIB BERHENTI** menunggu konfirmasi User telah selesai melakukan commit di GitHub Desktop sebelum memulai Task ID berikutnya.
- **Mitigasi Regresi:** Perubahan pada `src/shared/utils/*` di tengah Stage 5 wajib diikuti pemeriksaan `npx tsc --noEmit` terhadap seluruh modul yang sudah dibuat.
- **Uji Baseline Sebelum Commit:** Kode wajib dalam kondisi kompilasi & lint bersih (`0 errors`) pada setiap akhir task.
- **Rencana Stage 6 & 7 Setelah Milestone 5:** Setelah seluruh task selesai, jalankan Stage 6 (QA cepat berbasis checklist `TEST_PLAN.md` + `QA_REPORT.md` + Preview/Production Deploy Vercel) dan Stage 7 (`README.md`, `CHANGELOG.md`, `OPERATIONS.md`, `USER_MANUAL.md`).
