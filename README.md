# Sistem Informasi Rekapitulasi Pilkades Lombok Barat (`Pilkades Lobar v1.0.0`)

> Aplikasi web *mobile-first* untuk input suara *live* per TPS (`1–20` TPS/desa), unggah bukti foto Form C1 terenkripsi, verifikasi berjenjang multi-Admin per kecamatan, penguncian jadwal WITA, serta dasbor rekapitulasi dan daftar pemenang **77 Desa** (706 TPS, 300 Calon) di Kabupaten Lombok Barat.

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8)](https://tailwindcss.com/)
[![Version](https://img.shields.io/badge/Release-v1.0.0-0F766E)](CHANGELOG.md)

---

## 1. IKHTISAR SISTEM & FITUR UTAMA

### Fitur Kunci:
- **Portal Publik Transparan (`/` & `/desa/[id]`):**
  - Ringkasan progres kabupaten (10 Kecamatan, 77 Desa, 706 TPS, 300 Calon) dan status jadwal pelaksanaan WITA (`Asia/Makassar`).
  - Memisahkan tegas **Suara Valid (Terverifikasi Admin)** dan **Suara Sementara** (`DRAFT` + `MENUNGGU_VERIFIKASI` + `TERVERIFIKASI`).
  - Grafik perbandingan suara per calon & progres kecamatan (Recharts), deteksi pemenang/imbang, serta pratinjau foto Form C1 *read-only* (Signed URL 300 detik) khusus untuk TPS berstatus `TERVERIFIKASI`.
- **Portal Operator Lapangan *Mobile-First* (`/operator/login` & `/operator`):**
  - Mendukung 3 metode login fleksibel yang diatur Admin: **Kode Operator + PIN 6 Digit**, **Username + Password**, atau **Magic Link Ber-Token** (auto-login).
  - Penugasan per TPS (`SINGLE_TPS`), penyimpanan draft *idempotent* berulang tanpa duplikasi `(village_id, tps_number)`, kompresi `<canvas>` di browser, penguncian jadwal WITA otomatis, dan penguncian permanen setelah **Submit Final**.
- **Portal Admin & Verifikasi Live (`/admin`, `/admin/master`, `/admin/operators`, `/admin/settings`):**
  - Antrean verifikasi FIFO *real-time* (Supabase Realtime + polling fallback 15 detik + notifikasi toast & suara *chime* opsional), **Filter Wilayah Kecamatan** untuk pembagian beban antar-Admin, *Auto-Next*, viewer Form C1 (zoom/putar/ganti foto), koreksi suara ber-audit log, serta **Papan Monitoring Matriks 77 Desa**.
  - Pengelolaan data desa (`1–20` TPS/desa), calon, generator massal akun per TPS + template pesan WhatsApp/CSV, rotasi kredensial instan (`token_version`), dan penutupan pelaksanaan manual.
- **Keamanan & Kepatuhan (OWASP / BSSN SPBE / UU PDP):**
  - *Row Level Security (RLS)* di seluruh 9 tabel PostgreSQL, `Zod .strict()` di seluruh Route Handler API, bucket privat `c1-evidences` dengan validasi *magic bytes* + *re-encoding* server `sharp` (strip EXIF/GPS, anti-*polyglot*, anti-*image bomb*), *rate limit* upload 10x/10m, dan header keamanan HTTP ketat.

---

## 2. TECH STACK & ARSITEKTUR

- **Framework Frontend & API Routes:** Next.js `16.4.6` (App Router, TypeScript `5.9`, Tailwind CSS `v4`, Recharts `v3`, `lucide-react`)
- **Database, Auth, Realtime & Private Storage:** Supabase (`PostgreSQL 16+`, `@supabase/ssr`, Supavisor Connection Pooler port `6543`)
- **Keamanan & Pengolahan Gambar:** `jose` (JWT Cookie HS256), `bcryptjs` (cost 12), `sharp` (`0.35.6` server-side re-encoding), `zod` (`v4`)
- **Deployment Target:** Vercel (Region `sin1` — Singapura)

Dokumentasi arsitektur lengkap (C4 Model Level 1–3, ERD 3NF, kontrak OpenAPI, & keamanan) tersedia di [docs/02-architecture/ARCHITECTURE.md](docs/02-architecture/ARCHITECTURE.md).

---

## 3. PANDUAN INSTALASI LOKAL (LOCAL DEVELOPMENT)

### 3.1 Prasyarat
- Node.js `v20.x` LTS atau lebih baru (diuji pada Node.js `v26`)
- Package Manager: `pnpm`
- Proyek **Supabase Cloud** aktif

### 3.2 Langkah Instalasi
1. **Clone repositori & masuk ke direktori proyek:**
   ```bash
   git clone <url-repositori-anda>
   cd pilkades-lobar
   ```
2. **Pasang dependensi:**
   ```bash
   pnpm install
   ```
3. **Konfigurasi Environment Variables (`.env.local`):**
   Salin `.env.example` menjadi `.env.local`, lalu isi nilai berikut:
   ```env
   NEXT_PUBLIC_SUPABASE_URL="https://[project-id].supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOi..."
   SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOi..."
   OPERATOR_SESSION_SECRET="minimal-32-karakter-acak-yang-aman"
   DATABASE_URL="postgresql://postgres.[id]:[pass]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require"
   DIRECT_URL="postgresql://postgres.[id]:[pass]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require"
   ```
4. **Terapkan migrasi SQL di Supabase (`supabase/migrations/`):**
   Jalankan berurutan `20261203000001_initial_schema.sql`, `20261203000002_increase_max_tps_to_20.sql`, dan `20261203000003_operator_per_tps.sql`, lalu jalankan seeding master data:
   ```bash
   pnpm db:seed
   pnpm db:generate-operators
   ```
5. **Jalankan server pengembangan:**
   ```bash
   pnpm dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

---

## 4. DAFTAR SKRIP TERMINAL (CLI) YANG TERSEDIA

| Perintah | Deskripsi |
|---|---|
| `pnpm dev` | Menjalankan server pengembangan lokal (`next dev`) |
| `pnpm typecheck` | Memeriksa tipe TypeScript secara menyeluruh (`tsc --noEmit`) |
| `pnpm lint` | Menjalankan audit kualitas kode (`eslint .`) |
| `pnpm build` | Mengompilasi build produksi Next.js (`next build`) |
| `pnpm start` | Menjalankan build produksi (`next start`) |
| `pnpm audit --prod` | Memeriksa kerentanan keamanan paket produksi |
| `pnpm db:seed` | Mengimpor/memperbarui 10 kecamatan, 77 desa, 300 calon dari `data/db_pilkades_2026.xlsx` |
| `pnpm db:generate-operators` | Membuat akun Operator untuk seluruh 706 TPS & ekspor CSV ke `exports/` |
| `pnpm qa:seed-demo` | Mengisi 8 desa skenario simulasi + foto C1 uji ke Supabase untuk presentasi |
| `pnpm qa:reset-transactions` | *Dry-run* aman pengecekan data transaksi simulasi sebelum pembersihan |
| `pnpm qa:reset-transactions -- --confirm` | **Pembersihan Pra-Hari-H:** Menghapus seluruh transaksi & foto uji tanpa menyentuh data master & 707 operator |
| `pnpm test:qa` | Menjalankan 9 kasus uji otomatis unit, keamanan, dan integrasi live Supabase |

---

## 5. DOKUMENTASI PROYEK LENGKAP (STAGE 1 – STAGE 7)

- **Stage 1 (Discovery & Requirements):** [REQUIREMENTS.md](docs/01-planning/REQUIREMENTS.md) | [SCOPE.md](docs/01-planning/SCOPE.md) | [USER_STORIES.md](docs/01-planning/USER_STORIES.md) | [CONTEXT_OF_USE.md](docs/01-planning/CONTEXT_OF_USE.md)
- **Stage 2 (Architecture & UI/UX):** [ARCHITECTURE.md](docs/02-architecture/ARCHITECTURE.md) | [DATABASE_SCHEMA.md](docs/02-architecture/DATABASE_SCHEMA.md) | [API_SPECIFICATION.md](docs/02-architecture/API_SPECIFICATION.md) | [SECURITY_DESIGN.md](docs/02-architecture/SECURITY_DESIGN.md) | [UI_UX_DESIGN.md](docs/02-architecture/UI_UX_DESIGN.md)
- **Stage 3 (Implementation Plan):** [IMPLEMENTATION_PLAN.md](docs/03-implementation/IMPLEMENTATION_PLAN.md)
- **Stage 6 (QA & Testing):** [TEST_PLAN.md](docs/04-quality/TEST_PLAN.md) | [QA_REPORT.md](docs/04-quality/QA_REPORT.md)
- **Stage 7 (Operations & Handover):** [DEPLOYMENT_PLAN.md](docs/05-operations/DEPLOYMENT_PLAN.md) | [OPERATIONS.md](docs/05-operations/OPERATIONS.md) | [USER_MANUAL.md](docs/05-operations/USER_MANUAL.md) | [CHANGELOG.md](CHANGELOG.md)
