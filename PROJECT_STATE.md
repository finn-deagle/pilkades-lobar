# Project State

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Terakhir Diperbarui:** 2026-12-04  
**Stage Saat Ini:** Stage 7 - Finalization, Handover & Release  
**Status Approval:** RELEASED (v1.0.0)  

---

## 1. IKHTISAR PROYEK
- **Deskripsi:** Aplikasi web *mobile-first* untuk menginputkan rekap perolehan suara Pilkades per TPS di setiap desa Kabupaten Lombok Barat (77 desa, 300 calon berdasarkan data referensi awal), disertai unggah bukti foto Form C1, alur verifikasi berjenjang oleh Admin, penjadwalan/penguncian masa input, serta dasbor rekapitulasi sementara/valid dan daftar pemenang per desa untuk Admin maupun Publik.
- **Tech Stack:** Next.js (App Router + TypeScript), Supabase (PostgreSQL 16, Auth, Private Storage, Realtime), Tailwind CSS, Recharts, Vercel (`sin1`).

---

## 2. STATUS SIKLUS PENGEMBANGAN (7 TAHAPAN)

| Stage | Nama Tahapan | Status | Deliverable Utama | Tanggal Selesai |
|---|---|---|---|---|
| Stage 1 | Discovery & Requirements | DONE | `docs/01-planning/REQUIREMENTS.md`, `SCOPE.md`, `USER_STORIES.md`, `CONTEXT_OF_USE.md` | 2026-12-03 |
| Stage 2 | System Architecture & UI/UX Design | DONE | `docs/02-architecture/ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `UI_UX_DESIGN.md` | 2026-12-03 |
| Stage 3 | Implementation Planning | DONE | `docs/03-implementation/IMPLEMENTATION_PLAN.md` | 2026-12-03 |
| Stage 4 | Project Setup & Scaffolding | DONE | Baseline runnable project di `src/` | 2026-12-03 |
| Stage 5 | Feature Development | DONE | Source code aplikasi di `src/` | 2026-12-03 |
| Stage 6 | Quality Assurance & Testing | DONE | `docs/04-quality/TEST_PLAN.md`, `QA_REPORT.md`, `tests/qa-suite.ts`, `scripts/qa-*.ts` | 2026-12-03 |
| Stage 7 | Finalization & Release | DONE | `README.md`, `CHANGELOG.md`, `DEPLOYMENT_PLAN.md`, `OPERATIONS.md`, `USER_MANUAL.md` | 2026-12-04 |

---

## 3. PROGRES MODUL & TASK AKTIF (WORK IN PROGRESS)
- **Modul Aktif:** Stage 7 — Finalization, Handover & Release (**Selesai — `v1.0.0`**)
- **Task Aktif:** Penyerahan rilis resmi `v1.0.0` (Seluruh Stage 1–7 Tuntas) — Menunggu Commit Akhir User
- **Estimasi / Status Progres:** Stage 1 s.d. Stage 7 selesai 100% (`RELEASED v1.0.0`)

---

## 4. LOG PROGRES SESI & HARIAN (PROGRESS LOG)
- **2026-12-03:** Inisialisasi proyek Pilkades Lobar, penyelesaian Stage 1 (Requirements), Stage 2 (Architecture & UI/UX Design), Stage 3 (Implementation Plan), dan Stage 4 (Setup, Skema 3NF+RLS & Seeding 77 Desa / 300 Calon).
- **2026-12-03:** Penyelesaian `TSK-IMP-010` (Backend Auth Admin & 3-Mode Operator JWT cookie, RBAC & WITA schedule guards, Audit Log service, Next.js 16 `proxy.ts`, dan `instrumentation.ts` `ipv4first`).
- **2026-12-03:** Penyelesaian `TSK-IMP-011` (Halaman `/admin/login` dan portal masuk adaptif `/operator/login` untuk mode PIN, Password, Magic Link `?token=...` & status jadwal WITA).
- **2026-12-03:** Penyelesaian `TSK-IMP-012` (Backend API `/api/v1/admin/settings` & `/close-election` untuk tanggal pelaksanaan WITA, mode akses Operator, tutup manual, dan audit log).
- **2026-12-03:** Penyelesaian `TSK-IMP-013` (Komponen navigasi `AdminNav` & halaman `/admin/settings` untuk jadwal WITA, pemilih 4 mode akses Operator, dan modal tutup pelaksanaan) — **Milestone 2 Selesai**.
- **2026-12-03:** Penyelesaian `TSK-IMP-020` (Backend API CRUD `/api/v1/admin/villages` dan `/candidates` dengan validasi `tps_count` 1–15, pencegahan nomor urut ganda, dan proteksi FK).
- **2026-12-03:** Penyelesaian `TSK-IMP-021` (Halaman `/admin/master` responsif untuk manajemen 77 desa, atur `tps_count` 1–15, serta CRUD calon per desa).
- **2026-12-03:** Penyelesaian `TSK-IMP-022` (Backend API CRUD `/api/v1/admin/operators` + `/rotate-credentials` dengan sanitasi hash, bcrypt cost 12, SHA-256 magic token, dan pencabutan sesi `token_version`).
- **2026-12-03:** Penyelesaian `TSK-IMP-023` (Halaman `/admin/operators` untuk CRUD operator, rotasi PIN/Password/Magic Link, salin tautan sekali tampil, buka kunci, dan nonaktifkan akun) — **Milestone 3 Selesai**.
- **2026-12-03:** Pembaruan batas maksimal jumlah TPS per desa dari 15 menjadi **20 TPS** pada migrasi DB (`20261203000002_increase_max_tps_to_20.sql`), validasi Zod, UI `/admin/master`, dan seluruh dokumen spesifikasi.
- **2026-12-03:** Koreksi model penugasan Operator menjadi **per TPS** (`village_id` + `tps_number`, 706 TPS di 77 desa), pembaruan sesi & UI `/admin/operators`, endpoint `/api/v1/admin/operators/generate-village` (ekspor CSV), serta script massal `pnpm db:generate-operators`.
- **2026-12-03:** Penyelesaian `TSK-IMP-030` (Backend Modul Tally Operator: `/api/v1/operator/villages`, `/tps`, `/tps/draft`, `/tps/c1-upload`, `/tps/submit`) dengan pembatasan akses per desa/TPS operator, validasi *magic bytes* + *re-encoding* `sharp` (anti-*polyglot*/EXIF/*image bomb*) ke bucket privat `c1-evidences`, *rate limit* unggah 10x/10 menit, anti-duplikasi `(village_id, tps_number)`, penguncian jadwal WITA, serta penguncian permanen pasca *Submit Final*.
- **2026-12-03:** Penyelesaian `TSK-IMP-031` (Frontend UI Mobile-First Modul Tally Operator: `/operator`, `StatusBadge.tsx`, `TpsGrid.tsx`) dengan pemilih desa/TPS sesuai cakupan operator, input suara numerik aman *auto-zoom*, tombol *Coba Lagi* saat gagal jaringan, kompresi & re-render `<canvas>` foto Form C1 (`image/jpeg|png|webp`), serta modal konfirmasi penguncian *Submit Final*.
- **2026-12-03:** Penyelesaian `TSK-IMP-040` (Backend Modul Verification & Monitoring Admin: `/api/v1/admin/verifications`, `[id]`, `approve`, `correct`, dan `/api/v1/admin/monitoring/villages`) dengan antrean FIFO + *Auto-Next* (`next_submission_id` & `meta.pending_count`), Signed URL C1 300 detik, koreksi suara/foto C1 (JSON & *multipart* dengan re-encoding `sharp`), audit log sebelum/sesudah, serta matriks progres 77 desa.
- **2026-12-03:** Penyelesaian `TSK-IMP-041` (Frontend UI Modul Verification & Monitoring Admin: `/admin`, `C1Viewer.tsx`, `VerificationToast.tsx`, `MonitoringMatrix.tsx`) dengan sinkronisasi *live* Supabase Realtime + polling fallback 15 detik, notifikasi toast + *chime* suara opsional, viewer C1 zoom/rotate/ganti foto, koreksi angka & *Auto-Next* antrean FIFO, serta papan monitoring matriks 77 desa — **Milestone 4 Selesai**.
- **2026-12-03:** Penambahan **Filter Verifikasi per Kecamatan** (`district_id`) pada API & UI `/admin` sehingga beberapa Admin dapat membagi antrean verifikasi FIFO, *Auto-Next*, dan notifikasi toast/suara berdasarkan kecamatan masing-masing (tersimpan otomatis di `localStorage`).
- **2026-12-03:** Penyelesaian `TSK-IMP-050` (Backend Modul Recap Publik: `/api/v1/public/summary`, `/winners`, `/villages/[villageId]/recap`) berbasis SQL views `v_village_progress_summary` & `v_village_candidate_recap` dengan pemisahan ketat `verified_votes` vs `provisional_votes`, cache CDN singkat `s-maxage=5`, dan nol kebocoran path C1 atau identitas operator.
- **2026-12-03:** Penyelesaian `TSK-IMP-051` (Frontend UI Mobile-First Modul Recap Publik: `/`, `/desa/[id]`, `RecapChart.tsx`) dengan kartu progres & daftar pemenang 77 desa, pemisahan jelas badge **Valid** vs **Sementara**, grafik Recharts kecamatan & per calon, serta status TPS per desa — **Milestone 5 & Stage 5 Selesai (18/18 Task)**.
- **2026-12-04:** Optimasi paket gratis (**Vercel Hobby + Supabase Free**) untuk 706 Operator + 4 Admin + 1.000–2.000 pengunjung publik: menonaktifkan akses foto Form C1 di halaman publik `/desa/[id]` (nol *egress* gambar publik & isolasi C1 ketat hanya untuk Admin/Operator), menaikkan cache edge publik ke `s-maxage=30` & *auto-refresh* `60s`, serta menghapus `"memory": 1024` di `vercel.json`.
- **2026-12-06:** Penyempurnaan Rekapitulasi Publik (`/` dan `/desa/[id]`): menambahkan indikator **Selisih Suara** calon pada `/desa/[id]`, memisahkan perhitungan **Valid** (`TERVERIFIKASI`) vs **Sementara** (`DRAFT + MENUNGGU_VERIFIKASI` sehingga menjadi `0` saat 100% terverifikasi), menambahkan metrik **Total Suara** (`Valid + Sementara`), serta mengganti kotak **Menunggu / Draft** pada `/desa/[id]` dengan **Total Suara**.
- **2026-12-06:** Penambahan pengaturan **Jam Mulai Penghitungan Suara (WITA)** pada `/admin/settings` (`election_start_time`, default **`14:00` WITA**) beserta migrasi `20261206000002_election_start_time.sql` dan penguncian jendela input sebelum jam mulai pada hari pelaksanaan.
- **2026-12-06:** Implementasi pembatasan **1 Sesi Aktif Tunggal per Akun Operator (Opsi B)** beserta migrasi `20261206000003_operator_single_session.sql`: menolak login ganda (`409 SESSION_ALREADY_ACTIVE`) sambil mempertahankan sesi perangkat pertama, mencatat **Peringatan Login Ganda** ke `audit_logs` & `/admin/operators`, serta memisahkan aksi **Cabut Sesi** (tanpa mengubah link) dan **Rotasi / Link Baru**.
- **2026-12-06:** Implementasi **Auto-Lock Spam 2 Tingkat** pada endpoint Operator (`Simpan Draft` & `Upload C1`) beserta migrasi `20261206000004_operator_spam_autolock.sql`: `Simpan Draft` (15x/menit `429`, >30x/menit auto-lock) dan `Upload C1` (5x/10 menit `429`, >12x/10 menit auto-lock), pembekuan sesi otomatis + pencatatan `audit_logs`, serta filter/alert **Auto-Lock Spam** pada `/admin/operators`.
- **2026-12-07:** Optimasi lanjutan kapasitas publik (*Vercel Hobby + Supabase Free*): menghapus *auto-refresh* 60 detik pada `/` dan `/desa/[id]` (pembaruan manual lewat tombol **Segarkan**), serta mengubah pencarian & filter pada `/` menjadi *client-side* dari endpoint tetap `/api/v1/public/winners?status=ALL` (0 *cache miss* ke Supabase).
- **2026-12-07:** Penambahan tab **Selisih Tipis ($\le$10)** di `/admin` (`CloseRaceTable.tsx` & `GET /api/v1/admin/monitoring/close-races`) untuk memantau desa rawan potensi gugatan (`vote_margin` $\le 10$ suara) lengkap dengan tombol **Cek TPS & C1**, serta indikator selisih suara netral pada kartu desa beranda publik `/`.
- **2026-12-07:** Penyempurnaan ergonomi *mobile-first* halaman `/operator` (Pilihan B): sticky footer bawah khusus tombol **Simpan Draft** penuh berwarna amber (`#D97706`), sedangkan tombol **Submit Final & Kunci** dipindahkan ke bagian paling bawah di bawah kartu Foto Form C1 guna mencegah salah tekan.
- **2026-12-03:** Penyelesaian **Stage 6 (Quality Assurance & Testing)**: penyusunan [TEST_PLAN.md](docs/04-quality/TEST_PLAN.md) & [QA_REPORT.md](docs/04-quality/QA_REPORT.md), pembuatan skrip skenario simulasi presentasi (`pnpm qa:seed-demo`) & reset transaksi aman (`pnpm qa:reset-transactions`), eksekusi `9/9` kasus uji otomatis (`pnpm test:qa`), `typecheck`, `lint`, `build`, dan `pnpm audit --prod` (`0 vulnerabilities`) dengan rekomendasi **GO FOR RELEASE**.
- **2026-12-04:** Penyelesaian **Stage 7 (Finalization, Handover & Release `v1.0.0`)**: penyusunan [DEPLOYMENT_PLAN.md](docs/05-operations/DEPLOYMENT_PLAN.md), [OPERATIONS.md](docs/05-operations/OPERATIONS.md) (IEEE 1219), dan [USER_MANUAL.md](docs/05-operations/USER_MANUAL.md) (IEEE 1063), pembaruan [README.md](README.md) resmi, bump versi `1.0.0` pada `package.json`, serta kompilasi rilis `CHANGELOG.md [1.0.0]`.
- **2026-12-08:** Penambahan fitur **Toggle Visibilitas Rekapitulasi Publik** (`is_public_recap_enabled` di `/admin/settings` & proteksi `/api/v1/public/*` + `/` + `/desa/[id]`) dan **Portal Monitoring Pimpinan** (`/pimpinan`, `/pimpinan/login`, `/api/v1/pimpinan/*`, `/api/v1/auth/leader/*`) menggunakan 1 Magic Link bersama (hanya-baca, tanpa akses foto Form C1) beserta migrasi `20261208000001_public_toggle_and_leader_link.sql`.

---

## 5. CATATAN KEPUTUSAN & KESEPAKATAN
- **Model Akses Operator Fleksibel (Configurable Auth Mode):** Sistem mendukung 3 mode akses operator yang dapat dipilih/diaktifkan oleh Admin di Pengaturan Sistem tanpa konflik: (1) Username & Password, (2) Kode Akses / PIN Operator, dan (3) Link Khusus Ber-Token (Magic URL), disatukan melalui sesi cookie `pilkades_op_session` terverifikasi di server.
- **Peran Pengguna:** 2 Peran utama (Admin dan Operator lapangan per TPS pada tiap desa, ditambah dukungan akun lintas wilayah untuk kebutuhan demo/supervisi), serta akses baca publik untuk halaman rekapitulasi.
- **Struktur TPS per Desa:** Maksimal 20 TPS per desa; setiap desa memiliki konfigurasi jumlah TPS masing-masing (1–20) dan kunci unik `(village_id, tps_number)` untuk menjamin nol duplikasi.
- **Transparansi Status Rekap Publik:** Halaman rekap memisahkan tegas **Data Sementara (Belum Terverifikasi)** dan **Data Valid (Terverifikasi Admin)**.
- **Paket Inti Monitoring & Notifikasi Verifikasi Admin:** Verification Inbox (FIFO + badge counter + *Auto-Next*), pembaruan live (Supabase Realtime + smart polling fallback 15s + toast & suara opsional), serta Papan Monitoring Matriks 77 Desa dengan 4 filter cepat dan kotak mini TPS.
- **Granularitas Task Implementasi:** 18 Task Atomik (`TSK-IMP-001` s.d. `TSK-IMP-051`) dengan aturan ketat 1 Task = 1 Modul/Layer = 1 Commit = 1 Handoff.

---

## 6. RISIKO & BLOCKER
- Memerlukan kredensial proyek **Supabase Cloud** (`.env.local`) mulai `TSK-IMP-003` dan `TSK-IMP-004` untuk menerapkan skema migrasi dan seeding 77 desa & 300 calon.

---

## 7. LANGKAH BERIKUTNYA (NEXT STEPS)
1. User melakukan commit akhir rilis `v1.0.0` di GitHub Desktop (serta opsional push & deploy ke Vercel produksi).
2. Setelah selesai presentasi demo, jalankan `pnpm qa:reset-transactions -- --confirm` untuk membersihkan data transaksi simulasi sebelum hari pelaksanaan Pilkades.
