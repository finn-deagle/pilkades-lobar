# Changelog - Sistem Informasi Rekapitulasi Pilkades Lombok Barat

Semua perubahan penting pada proyek perangkat lunak ini akan didokumentasikan dalam file ini.

Format dokumen ini mengacu pada standar internasional [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan mematuhi penomoran versi [Semantic Versioning (SemVer 2.0.0)](https://semver.org/lang/id/).

---

## [Unreleased]
*Perubahan yang belum dirilis ke versi publik akan ditampung di bawah bagian ini selama masa pengembangan aktif (Stage 1 s/d Stage 6).*

### Added
- Inisialisasi spesifikasi kebutuhan sistem (Stage 1), arsitektur C4/3NF/RBAC/UI-UX (Stage 2), dan rencana implementasi 18 task atomik (Stage 3).
- Scaffolding baseline Next.js App Router (TypeScript + Tailwind CSS), konfigurasi klien Supabase SSR (`@supabase/ssr`), serta konfigurasi keamanan & deployment Vercel region `sin1` (`TSK-IMP-001`).
- Implementasi utilitas inti bersama (`apiClient`, `formatters` WITA, validator Zod, deteksi *magic bytes*, kompresi gambar C1 klien) dan komponen primitif UI *mobile-first* (`TSK-IMP-002`).
- Skema migrasi PostgreSQL 3NF (9 tabel, 2 views rekapitulasi, indeks FK/parsial/GIN, kebijakan RLS Supabase, realtime publication, dan bucket privat `c1-evidences`) beserta tipe TypeScript `database.ts` (`TSK-IMP-003`).
- Script *data seeding* idempoten `scripts/seed-pilkades.ts` (`pnpm db:seed`) untuk mengimpor 10 kecamatan, 77 desa, 300 calon dari `data/db_pilkades_2026.xlsx`, dan akun operator demo (`TSK-IMP-004`).
- Backend Modul Auth & Audit (`TSK-IMP-010`): autentikasi Admin via Supabase Auth, autentikasi terpadu 3-mode Operator (Password, PIN, Magic Link) via cookie JWT `pilkades_op_session`, penguncian jadwal WITA (`Asia/Makassar`), proteksi *brute-force* 5x gagal, `audit_logs`, `proxy.ts`, dan `instrumentation.ts`.
- Frontend UI Modul Auth (`TSK-IMP-011`): halaman `/admin/login` serta portal masuk *mobile-first* `/operator/login` yang beradaptasi otomatis terhadap mode akses aktif (`PIN`, `PASSWORD`, `MAGIC_LINK`, `ALL`) beserta auto-login tautan token dan indikator status jadwal WITA.
- Backend Modul Settings (`TSK-IMP-012`): API `GET/PATCH /api/v1/admin/settings` dan `POST /api/v1/admin/settings/close-election` untuk mengatur tanggal pelaksanaan WITA, mode autentikasi Operator, penutupan manual, serta pencatatan audit.
- Frontend UI Modul Settings (`TSK-IMP-013`): komponen navigasi `AdminNav` responsif dan halaman `/admin/settings` untuk pengaturan tanggal pelaksanaan WITA, pemilih mode akses Operator, serta kontrol penguncian manual dengan modal konfirmasi.
- Backend Modul Master Desa & Calon (`TSK-IMP-020`): API CRUD `/api/v1/admin/villages` (validasi `tps_count` 1–15) dan `/api/v1/admin/candidates` (pencegahan nomor urut ganda per desa & proteksi hapus data berelasi).
- Frontend UI Modul Master Desa & Calon (`TSK-IMP-021`): halaman `/admin/master` untuk pencarian & filter 77 desa, pengaturan jumlah TPS 1–15 per desa, serta tambah/edit/hapus daftar calon per desa.
- Backend Modul Operators (`TSK-IMP-022`): API CRUD `/api/v1/admin/operators` dan `/rotate-credentials` dengan sanitasi respons (tanpa membocorkan hash), hashing `bcrypt` cost 12, generasi token Magic Link `SHA-256`, serta pencabutan sesi instan via `token_version`.
- Frontend UI Modul Operators (`TSK-IMP-023`): halaman `/admin/operators` untuk pembuatan & pengeditan operator, rotasi PIN/Password/Magic Link, modal salin Link Khusus sekali tampil, buka kunci brute-force, serta aktivasi/nonaktivasi akun.
- Backend Modul Tally Operator (`TSK-IMP-030`): API `/api/v1/operator/villages`, `/tps`, `/tps/draft`, `/tps/c1-upload`, dan `/tps/submit` dengan penegakan akses desa/TPS operator, *idempotent upsert* draft per `(village_id, tps_number)`, validasi *magic bytes* + *re-encoding* server `sharp` (anti-*polyglot*/*image bomb* + strip EXIF) ke bucket privat `c1-evidences` (Signed URL 300 detik), *rate limit* unggah 10x/10 menit, penguncian jadwal WITA, audit log, dan penguncian otomatis setelah *Submit Final*.
- Frontend UI Mobile-First Modul Tally Operator (`TSK-IMP-031`): komponen bersama `StatusBadge.tsx` & `TpsGrid.tsx` serta halaman `/operator` dengan pemilih TPS otomatis sesuai cakupan akun (`SINGLE_TPS` / `SINGLE_VILLAGE` / `ALL_VILLAGES`), input suara per calon nyaman layar `360px–375px`, kompresi `<canvas>` & unggah foto Form C1 (`image/jpeg|png|webp`), *sticky thumb-zone footer*, dan modal konfirmasi penguncian *Submit Final*.
- Backend Modul Verification & Monitoring Admin (`TSK-IMP-040`): API `/api/v1/admin/verifications`, `[id]`, `approve`, `correct` (JSON & *multipart*), serta `/api/v1/admin/monitoring/villages` untuk antrean verifikasi FIFO (`next_submission_id` *Auto-Next* & `meta` counter), Signed URL C1 300 detik, koreksi suara/foto C1 aman (`sharp` + rekam selisih di `audit_logs`), dan matriks 77 desa (4 kategori + `tps_grid`).
- Frontend UI Modul Verification & Monitoring Admin (`TSK-IMP-041`): komponen `C1Viewer.tsx`, `VerificationToast.tsx`, & `MonitoringMatrix.tsx` serta halaman `/admin` dengan sinkronisasi *live* Supabase Realtime + polling 15 detik, toast + toggle suara notifikasi, pemeriksaan/zoom/putar/ganti foto C1, koreksi suara & *Auto-Next* FIFO, serta papan monitoring matriks 77 desa.
- Filter Wilayah Kecamatan (`district_id`) pada antrean verifikasi Admin (`/api/v1/admin/verifications*` & `/admin`) untuk pembagian tugas antar-Admin per kecamatan beserta penyaringan *Auto-Next* dan notifikasi toast/suara.
- Backend Modul Recap Publik (`TSK-IMP-050`): API *read-only* `/api/v1/public/summary`, `/winners`, dan `/villages/[villageId]/recap` berbasis SQL views rekapitulasi dengan pemisahan tegas suara **Valid (Terverifikasi)** vs **Sementara**, cache edge `s-maxage=5`, dan tanpa mengekspos path C1 maupun kredensial/identitas operator.
- Frontend UI Mobile-First Modul Recap Publik (`TSK-IMP-051`): komponen grafik Recharts (`RecapChart.tsx`), dasbor publik `/` (ringkasan WITA, daftar pemenang 77 desa, filter kecamatan/status, grafik progres kecamatan), halaman detail desa `/desa/[id]` (perbandingan suara Valid vs Sementara dan status tiap TPS), serta pratinjau foto Form C1 *read-only* via *Signed URL* 300 detik khusus TPS berstatus `TERVERIFIKASI`.
- Rangkaian Jaminan Mutu Stage 6 (`TEST_PLAN.md`, `QA_REPORT.md`, `tests/qa-suite.ts`): 9 uji otomatis unit/keamanan/integrasi (`pnpm test:qa`), script data simulasi skenario presentasi (`pnpm qa:seed-demo`), serta script pembersihan transaksi pra-pelaksanaan berpelindung *dry-run* dan `--confirm` (`pnpm qa:reset-transactions`).

### Changed
- Menaikkan batas maksimal jumlah TPS per desa dari 15 menjadi 20 TPS (`villages.tps_count` dan `tps_submissions.tps_number`) melalui migrasi SQL `20261203000002_increase_max_tps_to_20.sql`, validator Zod, UI `/admin/master`, dan seluruh dokumentasi proyek.
- Mengubah model penugasan Operator menjadi per TPS (`village_id` + `tps_number` via migrasi `20261203000003_operator_per_tps.sql`), memperbarui sesi JWT `pilkades_op_session`, menambahkan fitur **Generate Akun TPS per Desa** (ekspor CSV) di `/admin/operators`, serta menambahkan script CLI `pnpm db:generate-operators` untuk seluruh 706 TPS.
