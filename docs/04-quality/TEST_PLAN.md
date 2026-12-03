# Master & System Test Plan (IEEE Std 829-2008 Standard)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0  
**Status:** FINAL — Dieksekusi  
**Standar Rekayasa:** IEEE Std 829-2008 (Software and System Test Documentation)  
**Dokumen Kebutuhan (Induk):** [REQUIREMENTS.md](../01-planning/REQUIREMENTS.md)  
**Tingkat Integritas Sistem (Integrity Level):** Level 3 *(Major — Sistem Rekapitulasi Pemilihan Kepala Desa Publik)*  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. PENDAHULUAN & RUANG LINGKUP (INTRODUCTION & SCOPE)

### 1.1 Tujuan Rencana Pengujian
Menjamin bahwa seluruh modul yang dibangun pada Stage 4 dan Stage 5 memenuhi seluruh spesifikasi antarmuka, fungsional, non-fungsional, aturan bisnis, serta kontrol keamanan pada [REQUIREMENTS.md](../01-planning/REQUIREMENTS.md) dan [SECURITY_DESIGN.md](../02-architecture/SECURITY_DESIGN.md), sekaligus menyiapkan skenario data dummy untuk presentasi dan mekanisme pembersihan (*pre-election reset*) yang aman sebelum hari pelaksanaan.

### 1.2 Cakupan Pengujian (Test Scope)
- **Komponen yang Diuji (*Features to be Tested*):**
  - Autentikasi Admin (Supabase Auth) & 3-Mode Operator (`PIN`, `PASSWORD`, `MAGIC_LINK`, `ALL`), JWT cookie `pilkades_op_session`, *brute-force lockout*, serta kontrol jadwal WITA (`/admin/settings`).
  - Manajemen Master Desa (1–20 TPS per desa), Calon, dan Manajemen Operator per TPS (`village_id` + `tps_number`).
  - Modul Tally Operator (`/api/v1/operator/*` & `/operator`): *idempotent draft upsert*, unggah Form C1 aman (*magic bytes*, *re-encoding* `sharp` anti-*polyglot*/EXIF/*image bomb*, *rate limit* 10x/10 menit), serta penguncian pasca *Submit Final*.
  - Modul Verifikasi & Monitoring Admin (`/api/v1/admin/verifications*`, `/monitoring/villages`, `/admin`): antrean FIFO terfilter kecamatan, *Auto-Next*, Signed URL 300 detik, koreksi suara/foto C1, dan matriks 77 desa.
  - Modul Recap Publik (`/api/v1/public/*`, `/`, `/desa/[id]`): pemisahan suara **Valid** vs **Sementara**, deteksi pemenang/seri, tombol **Lihat Foto C1** khusus TPS `TERVERIFIKASI`, serta isolasi nol kebocoran data privat.
  - Tooling Simulasi & Retensi Pra-Pelaksanaan (`pnpm qa:seed-demo` & `pnpm qa:reset-transactions`).
- **Komponen yang Tidak Diuji (*Features Not to be Tested*):**
  - Infrastruktur internal cloud pihak ketiga (Vercel Edge Network & Supabase Managed Postgres availability SLA).

---

## 2. METODOLOGI & TINGKATAN PENGUJIAN (APPROACH & TEST LEVELS)

1. **Unit & Security Testing (`tests/qa-suite.ts`):** Menguji validator Zod `.strict()`, deteksi *magic bytes*, *re-encoding* `sharp` terhadap payload *polyglot*, *signing*/*tamper check* JWT Operator, dan formatter WITA.
2. **Component & Live Service Integration Testing (`tests/qa-suite.ts`):** Menguji `RecapService` dan `VerificationService` langsung terhadap basis data Supabase Cloud yang berisi 10 kecamatan, 77 desa, 706 TPS, 300 calon, dan 8 desa skenario simulasi.
3. **Static Quality & Supply-Chain Audit:** Menjalankan `tsc --noEmit` (type safety), `eslint .` (React 19 & Next.js rules), `next build` (kompilasi produksi), serta `pnpm audit --prod`.
4. **Dress Rehearsal & Pre-Election Reset Verification (`scripts/qa-seed-demo.ts` & `scripts/qa-reset-transactions.ts`):** Memverifikasi keutuhan data simulasi presentasi serta keamanan mode *dry-run* dan proteksi `--confirm` pada reset transaksi.

---

## 3. KRITERIA KELULUSAN & PENGHENTIAN (PASS/FAIL CRITERIA)

### 3.1 Kriteria Kelulusan Pengujian (*Pass/Fail Criteria*)
- **Tingkat Kelulusan Automated Test Suite:** `100%` dari kasus uji otomatis di `pnpm test:qa` berstatus `PASSED` (target minimum standar: $\ge 95\%$).
- **Nol Cacat Kritis (*Zero Critical Defects*):** Tidak ada cacat *Severity 1* maupun *Severity 2* terbuka.
- **Kepatuhan Build & Audit:** `pnpm typecheck`, `pnpm lint`, `pnpm build`, dan `pnpm audit --prod` selesai dengan `exit code 0`.

### 3.2 Kriteria Penghentian Sementara & Dimulai Kembali (*Suspension & Resumption*)
- **Penghentian Sementara (*Suspension*):** Apabila ditemukan kegagalan integritas data (misal duplikasi TPS, kebocoran path privat, atau error kompilasi).
- **Dimulai Kembali (*Resumption*):** Setelah perbaikan diterapkan dan seluruh rangkaian tes regresi dijalankan ulang dengan hasil lolos.

---

## 4. REQUIREMENTS TRACEABILITY MATRIX (RTM)

| ID Kebutuhan | Deskripsi Kebutuhan | ID Kasus Uji | Tingkat Uji | Prioritas |
|---|---|---|---|---|
| `SRS-INT-001`–`003` | UI *mobile-first*, status TPS, rekap **Valid** vs **Sementara** & grafik | `TC-FNC-008`, `TC-INT-001`, `TC-INT-002` | Integration / Build | High |
| `SRS-INT-010` | Penyimpanan foto Form C1 privat + Signed URL 300 detik | `TC-SEC-001`, `TC-INT-003`, `TC-INT-004` | Security / Integration | High |
| `SRS-FNC-001`–`003` | Master Desa (1–20 TPS), Calon unik, Operator per TPS | `TC-VAL-001`, `TC-AUTH-001`, `TC-INT-001` | Unit / Integration | High |
| `SRS-FNC-010`–`012` | Jadwal WITA, Tutup Pelaksanaan, 3-Mode Akses Operator | `TC-UTIL-001`, `TC-AUTH-001` | Unit / Code Audit | High |
| `SRS-FNC-020`–`022`, `BR-002`, `BR-003` | Draft *idempotent*, Upload C1 aman, kunci *Submit Final* | `TC-SEC-001`, `TC-SEC-002`, `TC-VAL-001` | Security / Unit | High |
| `SRS-FNC-030`–`031` | Verifikasi FIFO + filter kecamatan + koreksi suara/C1 | `TC-INT-004` | Integration | High |
| `SRS-FNC-040`–`041`, `BR-004` | Rekap desa, pemisahan Valid vs Sementara, pemenang/seri & C1 publik | `TC-INT-001`, `TC-INT-002`, `TC-INT-003` | Integration | High |
| `SRS-NFR-001`–`003` | Skalabilitas 77 desa / 706 TPS, responsif, anti-duplikasi | `TC-INT-001`, `TC-INT-004`, `TC-OPS-001` | Integration / Simulation | High |
| `SRS-SEC-001`–`003`, `BR-001` | Sanitasi input, anti-*webshell*/*polyglot*, JWT & RLS | `TC-SEC-001`, `TC-SEC-002`, `TC-VAL-001`, `TC-AUTH-001` | Security | High |

---

## 5. DAFTAR SKENARIO DATA DUMMY PRESENTASI & KASUS UJI (`TC-xxx`)

### 5.1 Peta Skenario Data Dummy (`pnpm qa:seed-demo`)

| Desa | Kecamatan | Skenario | Kondisi TPS (`TERVERIFIKASI` / `MENUNGGU` / `DRAFT` / `TOTAL`) | Tujuan Presentasi |
|---|---|---|---|---|
| **Badrain** | Narmada | `VALID_FULL` | `7 / 0 / 0 / 7` | Desa 100% Valid, pemenang sah, 7 foto Form C1 PNG tampil di `/desa/[id]` |
| **Bagik Polak** | Labuapi | `VALID_FULL` | `7 / 0 / 0 / 7` | Desa 100% Valid lintas kecamatan |
| **Banyumulek** | Kediri | `VALID_FULL` | `13 / 0 / 0 / 13` | Desa ber-TPS besar 100% Valid |
| **Batu Kumbung** | Lingsar | `MIXED` | `4 / 3 / 1 / 11` | Campuran lengkap: tombol C1 hanya muncul di TPS 1–4; TPS 5–7 siap diverifikasi di `/admin` |
| **Bengkaung** | Batulayar | `MIXED` | `2 / 2 / 1 / 7` | Uji perbandingan Suara Valid vs Sementara |
| **Bukit Tinggi** | Gunungsari | `MIXED` | `3 / 2 / 1 / 8` | Uji progres parsial dan matriks monitoring |
| **Dasan Tapen** | Gerung | `TIE_SEMENTARA` | `1 / 1 / 1 / 9` | Uji deteksi otomatis perolehan **Imbang (Seri)** |
| **Jembatan Gantung** | Lembar | `PENDING_QUEUE` | `0 / 3 / 0 / 12` | Uji Filter Kecamatan & *Auto-Next* di `/admin` |
| *(69 desa lainnya)* | *(8 kecamatan)* | `BELUM_ADA_DATA` | `0 / 0 / 0` | Uji filter *Belum Masuk* di Papan Monitoring 77 Desa |

### 5.2 Spesifikasi Ringkas Kasus Uji (`TC-xxx`)

| ID Uji | Judul & Skenario Pengujian | Referensi SRS | Tipe | Kriteria Lulus (*Expected Result*) |
|---|---|---|---|---|
| `TC-SEC-001` | Validasi *Magic Bytes* JPEG/PNG/WebP & Tolak Webshell PHP/SVG XSS/Empty | `SRS-SEC-001`, `SRS-FNC-021` | Security | JPEG/PNG/WebP diterima; PHP/SVG/empty mengembalikan `null` |
| `TC-SEC-002` | Sanitasi *Polyglot* via `sharp` Re-encoding | `SRS-SEC-001`, `SRS-FNC-021` | Security | Payload PHP yang disisipkan setelah PNG hancur pasca *re-encoding* |
| `TC-VAL-001` | Validator Zod `.strict()` TPS `1..20`, Suara Non-Negatif, Tolak Field Asing & Duplikat | `SRS-FNC-001`, `SRS-FNC-020`, `SRS-SEC-001` | Unit | TPS 0/21, suara negatif/pecahan, duplikat calon, dan extra field ditolak |
| `TC-AUTH-001` | JWT Sesi Operator (`village_id` + `tps_number`) & Penolakan Token Termodifikasi | `SRS-SEC-002`, `SRS-FNC-003` | Security | Token valid memuat `vid` & `tps`; modifikasi signature ditolak (`null`) |
| `TC-UTIL-001` | Formatter Angka ID & Kalender WITA (`Asia/Makassar`) | `SRS-FNC-010`, `BR-001` | Unit | Format `YYYY-MM-DD`, ribuan titik (`12.500`), persen aman bagi nol |
| `TC-INT-001` | Integrasi `RecapService.getPublicSummary()` Skala Penuh | `SRS-FNC-040`, `SRS-NFR-002` | Integration | Mengembalikan `10` kecamatan, `77` desa, `706` TPS, `300` calon, agregat valid $\le$ sementara |
| `TC-INT-002` | Pemisahan `VALID` vs `SEMENTARA` & Deteksi Imbang pada `getPublicWinners()` | `SRS-FNC-041`, `BR-004` | Integration | Desa `VALID` memiliki `verified_tps_count == tps_count`; desa seri memiliki `is_tie = true` |
| `TC-INT-003` | Pengungkapan Foto C1 Publik Khusus `TERVERIFIKASI` & Nol Kebocoran Path/Operator | `SRS-INT-010`, `SRS-SEC-003` | Security / Integration | `c1_signed_url` hanya non-null di TPS `TERVERIFIKASI`; `c1_photo_path` & `operator_name_snapshot` absen |
| `TC-INT-004` | Antrean FIFO Verifikasi Terfilter Kecamatan, *Auto-Next*, & Matriks 77 Desa | `SRS-FNC-030`, `SRS-FNC-031` | Integration | Antrean terfilter `district_id` hanya memuat kecamatan terpilih; `global_meta` tetap akurat; matriks `77` desa / `706` TPS |
| `TC-OPS-001` | Verifikasi Safety Guard Reset Transaksi (`DRY-RUN` vs `--confirm`) | `SRS-NFR-002` | Operational | Menjalankan `pnpm qa:reset-transactions` tanpa `--confirm` nol penghapusan; master & 707 akun operator utuh |
| `TC-BLD-001` | Typecheck, Linter, Next.js Production Build, dan `pnpm audit --prod` | `SRS-NFR-001`, `SRS-SEC-001` | Static QA | `tsc --noEmit`, `eslint .`, `next build`, dan `pnpm audit --prod` exit code `0` |

---

## 6. LINGKUNGAN PENGUJIAN (TEST ENVIRONMENT & TOOLS)

- **Test Runner:** Node.js Test Runner via `tsx --test` (`tests/qa-suite.ts`).
- **Database & Storage Uji:** Supabase Cloud Terkelola (`PostgreSQL 16` + Private Bucket `c1-evidences`) dengan 10 kecamatan, 77 desa, 300 calon, 706 akun operator TPS (+1 demo lintas wilayah), dan 8 desa skenario simulasi.
- **Tools Tambahan:** `tsc --noEmit` (TypeScript 5.9.3), `eslint .` (ESLint 10 + `eslint-config-next`), `next build` (Next.js 16.4.6 Turbopack), dan `pnpm audit --prod`.

---

## 7. PANDUAN MENJALANKAN SCRIPT CLI SECARA MANUAL

Seluruh script dijalankan dari root folder proyek (`c:\Users\hayat\Documents\GitHub\pilkades-lobar`) melalui PowerShell / terminal dengan syarat file `.env.local` sudah terkonfigurasi.

### 7.1 Daftar Lengkap Perintah CLI QA, Simulasi & Data

| Perintah CLI | File Sumber | Fungsi & Kapan Digunakan |
|---|---|---|
| `pnpm qa:seed-demo` | [qa-seed-demo.ts](../../scripts/qa-seed-demo.ts) | Mengisi **8 desa skenario simulasi** (`VALID_FULL`, `MIXED`, `TIE_SEMENTARA`, `PENDING_QUEUE`) beserta **gambar PNG Form C1 uji** ke Supabase untuk presentasi & uji coba. Bersifat *idempotent* (bisa dijalankan ulang). |
| `pnpm test:qa` | [qa-suite.ts](../../tests/qa-suite.ts) | Menjalankan **9 kasus uji otomatis** (validasi *magic bytes*, *anti-polyglot* `sharp`, validator Zod `.strict()`, integritas JWT, & integrasi *live* DB 77 desa/706 TPS). *(Jalankan setelah `pnpm qa:seed-demo` agar skenario integrasi terpenuhi.)* |
| `pnpm qa:reset-transactions` | [qa-reset-transactions.ts](../../scripts/qa-reset-transactions.ts) | **Mode Dry-Run (Aman):** Menampilkan jumlah transaksi (`tps_submissions`, `tps_vote_entries`, file `c1-evidences`) dan data master tanpa menghapus data apa pun. |
| `pnpm qa:reset-transactions -- --confirm` | [qa-reset-transactions.ts](../../scripts/qa-reset-transactions.ts) | **Eksekusi Pembersihan Pra-Pelaksanaan:** Menghapus **hanya** seluruh transaksi & foto C1 simulasi agar siap hari-H, sambil menjaga utuh 10 kecamatan, 77 desa, 300 calon, dan 707 akun operator. |
| `pnpm typecheck` | `tsconfig.json` | Memeriksa seluruh tipe TypeScript (`tsc --noEmit`). |
| `pnpm lint` | `eslint.config.mjs` | Memeriksa aturan kualitas kode ESLint 10 & React 19 (`eslint .`). |
| `pnpm build` | `next.config.ts` | Menguji kompilasi build produksi Next.js 16 (`next build`). |
| `pnpm audit --prod` | `pnpm-lock.yaml` | Memeriksa potensi kerentanan keamanan (CVE) pada dependensi produksi. |
| `pnpm db:seed` | [seed-pilkades.ts](../../scripts/seed-pilkades.ts) | Mengimpor/memperbarui data master 10 kecamatan, 77 desa, 300 calon dari Excel secara *idempotent*. |
| `pnpm db:generate-operators` | [generate-tps-operators.ts](../../scripts/generate-tps-operators.ts) | Mengisi akun operator yang belum ada untuk seluruh 706 TPS dan mengekspor daftar PIN/Password/Magic Link ke `exports/operator-tps-credentials.csv`. |

### 7.2 Urutan Praktis Menjalankan Simulasi & Pembersihan Hari-H

1. **Untuk Presentasi / Demo ke Pimpinan:**
   ```powershell
   pnpm qa:seed-demo
   pnpm test:qa
   ```
   Setelah selesai, buka `/` (Dasbor Publik), `/desa/[id]` (Detail Desa & tombol **Lihat Foto C1**), serta `/admin` (Antrean Verifikasi + Filter Kecamatan + Matriks 77 Desa).

2. **Untuk Membersihkan Data Simulasi Sebelum Hari-H Pelaksanaan:**
   > ⚠️ **PERINGATAN:** Pastikan seluruh simulasi selesai sebelum menjalankan flag `--confirm`. Perintah di bawah akan menghapus seluruh suara dan foto Form C1 yang sedang ada di database (`tps_submissions`, `tps_vote_entries`, `c1-evidences`), namun **tetap mempertahankan** data 77 desa, 300 calon, dan seluruh 707 akun operator.

   ```powershell
   # Langkah 1: Cek terlebih dahulu jumlah data yang akan dibersihkan (aman, tidak menghapus)
   pnpm qa:reset-transactions

   # Langkah 2: Eksekusi pembersihan sebelum pelaksanaan
   pnpm qa:reset-transactions -- --confirm
   ```

