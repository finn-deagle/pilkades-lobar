# Changelog - Sistem Informasi Rekapitulasi Pilkades Lombok Barat

Semua perubahan penting pada proyek perangkat lunak ini akan didokumentasikan dalam file ini.

Format dokumen ini mengacu pada standar internasional [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan mematuhi penomoran versi [Semantic Versioning (SemVer 2.0.0)](https://semver.org/lang/id/).

---

## [Unreleased]

### Added
- **Toggle Visibilitas Rekapitulasi Publik (`is_public_recap_enabled`):** Kontrol instan di `/admin/settings` beserta proteksi pada `/`, `/desa/[id]`, dan `/api/v1/public/*` (`403 FORBIDDEN`) untuk menyembunyikan halaman publik sementara selama proses pemilihan berlangsung dan membukanya kembali setelah selesai tanpa redeploy.
- **Portal Monitoring Pimpinan (`/pimpinan` & `/pimpinan/login`):** Portal khusus hanya-baca menggunakan 1 tautan Magic Link bersama yang dikelola dari `/admin/settings` (`POST /api/v1/admin/settings/leader-link`, cookie JWT `pilkades_leader_session`) untuk memantau **Rekap 77 Desa**, **Monitoring 77 Desa**, dan **Selisih Tipis ($\le$10)** tanpa akses foto Form C1.
- **Kembalikan TPS ke Draft oleh Admin (`POST /api/v1/admin/verifications/[id]/reopen`):** Tombol **Kembalikan ke Draft (Minta Operator Perbaiki)** di `/admin` (dengan alasan wajib tercatat di `audit_logs`) untuk mengembalikan pengajuan `MENUNGGU_VERIFIKASI` menjadi `DRAFT` dan menampilkan banner catatan perbaikan Admin di `/operator`.

### Changed
- **Penghapusan Pembatasan 1 Perangkat Operator & Pembersihan UI:** Menghapus penguncian `SESSION_ALREADY_ACTIVE` (`409`) pada `loginOperator`, pencocokan `active_session_id` di `requireOperatorSession`, serta badge/filter/banner peringatan login ganda di `/admin/operators`.
- **Operator Multi-Desa (OPD):** Menambahkan kolom `assigned_village_ids UUID[]` (`20261210000001_operator_multi_villages.sql`), validasi cakupan `MULTI_VILLAGES` di modul Tally, dan pemilih multi-desa pada `/admin/operators`.
- **Migrasi DB `20261208000001_public_toggle_and_leader_link.sql`:** Penambahan kolom `is_public_recap_enabled`, `leader_magic_token_hash`, dan `leader_token_version` pada `public.system_settings`.

---

## [1.0.0] - 2026-12-04

### Added
- **Dokumentasi Rekayasa Lengkap (Stage 1–7):** Spesifikasi SyRS/SRS/HCD (`docs/01-planning/*`), Arsitektur C4/3NF/OpenAPI/Security/UI-UX (`docs/02-architecture/*`), Rencana Implementasi 18 Task (`docs/03-implementation/IMPLEMENTATION_PLAN.md`), Rencana Uji & Laporan QA (`docs/04-quality/TEST_PLAN.md`, `QA_REPORT.md`), serta Panduan Deployment, Operasional IEEE 1219, dan User Manual IEEE 1063 (`docs/05-operations/*`).
- **Fondasi Aplikasi & Database 3NF (`TSK-IMP-001` s.d. `TSK-IMP-004`):** Scaffolding Next.js 16 App Router (TypeScript + Tailwind CSS v4 + Vercel `sin1`), utilitas inti (`apiClient`, formatter WITA, validator Zod v4, deteksi *magic bytes*, kompresi `<canvas>`), skema PostgreSQL 9 tabel + 2 views rekapitulasi + RLS + Realtime + bucket privat `c1-evidences`, serta script seed Excel `pnpm db:seed` (10 kecamatan, 77 desa, 300 calon).
- **Autentikasi Ganda & Pengaturan Jadwal WITA (`TSK-IMP-010` s.d. `TSK-IMP-013`):** Login Admin Supabase Auth, autentikasi terpadu 3-mode Operator (`PIN`, `PASSWORD`, `MAGIC_LINK`, atau `ALL`) via cookie JWT `pilkades_op_session`, penguncian jadwal tanggal & jam mulai WITA (`Asia/Makassar`, default `14:00`), penutupan pelaksanaan manual, navigasi `AdminNav`, dan halaman `/admin/settings`.
- **Manajemen Master & Operator per TPS (`TSK-IMP-020` s.d. `TSK-IMP-023`):** API & UI `/admin/master` (kelola desa `1–20` TPS & calon unik) serta API & UI `/admin/operators` (CRUD operator per TPS, generator massal per desa/706 TPS, ekspor CSV, salin pesan WhatsApp, pembatasan **1 sesi aktif per akun** dengan **Peringatan Login Ganda**, aksi **Cabut Sesi** tanpa mengubah link, rotasi kredensial dengan `token_version`, buka kunci *brute-force*).
- **Modul Tally Operator *Mobile-First* (`TSK-IMP-030` s.d. `TSK-IMP-031`):** API `/api/v1/operator/*`, komponen `StatusBadge.tsx` & `TpsGrid.tsx`, serta halaman `/operator` (auto-rute cakupan `SINGLE_TPS`, input suara live, kompresi & unggah foto Form C1 aman, modal penguncian *Submit Final*).
- **Modul Verifikasi Live & Monitoring 77 Desa (`TSK-IMP-040` s.d. `TSK-IMP-041`):** API `/api/v1/admin/verifications*`, `/monitoring/villages`, & `/monitoring/close-races`, komponen `C1Viewer.tsx`, `VerificationToast.tsx` (dengan *chime* Web Audio opsional), `MonitoringMatrix.tsx`, & `CloseRaceTable.tsx`, serta halaman `/admin` (antrean FIFO *real-time* + polling 15 detik, **Filter Wilayah Kecamatan**, *Auto-Next*, koreksi suara/foto C1 ber-audit log, dan tab **Selisih Tipis ($\le$10)** untuk pemantauan potensi gugatan).
- **Modul Rekapitulasi Publik (`TSK-IMP-050` s.d. `TSK-IMP-051`):** API publik `/api/v1/public/*` (cache edge `s-maxage=30` untuk optimasi *free-tier*), grafik Recharts (`RecapChart.tsx`), dasbor publik `/` (status **Valid** dari `TERVERIFIKASI`, **Sementara** dari `DRAFT + MENUNGGU_VERIFIKASI`, dan **Total Suara = Valid + Sementara**, daftar pemenang 77 desa beserta selisih suara netral, rekap kecamatan, pencarian & filter *client-side* nol *cache-miss*, serta pembaruan manual lewat tombol **Segarkan** tanpa *auto-refresh*), serta halaman detail desa `/desa/[id]` (kartu **Total Suara**, **Selisih Suara** calon, status TPS *read-only*, tanpa mengekspos foto Form C1 ke publik).
- **Suite QA & Tooling Simulasi/Reset (`tests/qa-suite.ts`, `scripts/qa-*.ts`):** 9 kasus uji otomatis unit/keamanan/integrasi (`pnpm test:qa`), script data dummy presentasi 8 skenario (`pnpm qa:seed-demo`), dan script pembersihan transaksi pra-hari-H berpelindung *dry-run* + `--confirm` (`pnpm qa:reset-transactions`).

### Changed
- Menaikkan kapasitas maksimal jumlah TPS per desa dari `15` menjadi **`20` TPS** melalui migrasi `20261203000002_increase_max_tps_to_20.sql`, validator Zod, dan UI `/admin/master`.
- Menyempurnakan model penugasan Operator menjadi **per TPS** (`village_id` + `tps_number` via migrasi `20261203000003_operator_per_tps.sql`, total 706 TPS) lengkap dengan generator akun massal `pnpm db:generate-operators`.

### Security
- Mengamankan unggah foto Form C1 dengan validasi *magic bytes* (`JPG/PNG/WebP`), *re-encoding* server menggunakan `sharp` (auto-orient + strip EXIF/GPS & penghancuran *payload polyglot*), batas resolusi anti-*image bomb* (`6000×6000` px / `36 MP`), nama file UUID pada private bucket `c1-evidences`, serta pengaman **2 tingkat *rate limit* & *Auto-Lock Spam*** (`Simpan Draft`: 15x/menit limit & >30x/menit kunci otomatis; `Upload C1`: 5x/10 menit limit & >12x/10 menit kunci otomatis).
- Menegakkan header keamanan HTTP (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, HSTS, `Permissions-Policy: camera=(self)`), proteksi *brute-force* login 5x gagal (kunci 15 menit), dan audit `pnpm audit --prod` dengan hasil 0 kerentanan.
