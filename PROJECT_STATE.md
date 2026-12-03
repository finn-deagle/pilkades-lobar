# Project State

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Terakhir Diperbarui:** 2026-12-03  
**Stage Saat Ini:** Stage 4 selesai — Siap masuk Stage 5 (Feature Development)  
**Status Approval:** READY_TO_START  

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
| Stage 5 | Feature Development | PENDING | Source code aplikasi di `src/` | - |
| Stage 6 | Quality Assurance & Testing | PENDING | `docs/04-quality/TEST_PLAN.md`, `QA_REPORT.md` | - |
| Stage 7 | Finalization & Release | PENDING | `README.md`, `CHANGELOG.md`, `USER_MANUAL.md` | - |

---

## 3. PROGRES MODUL & TASK AKTIF (WORK IN PROGRESS)
- **Modul Aktif:** Milestone 1 — Fondasi & Setup (Stage 4 Selesai)
- **Task Aktif:** `TSK-IMP-004` (Idempotent Data Seeding 77 Desa & 300 Calon) — Selesai, menunggu eksekusi SQL GRANT & commit User
- **Estimasi / Status Progres:** 4 / 18 Task selesai (~22% total rencana)

---

## 4. LOG PROGRES SESI & HARIAN (PROGRESS LOG)
- **2026-12-03:** Inisialisasi proyek Pilkades Lobar, penyelesaian Stage 1 (Requirements), Stage 2 (Architecture & UI/UX Design), dan Stage 3 (Implementation Plan — 18 task atomik).
- **2026-12-03:** Penyelesaian `TSK-IMP-001` (scaffolding Next.js App Router, klien Supabase SSR, konfigurasi Vercel `sin1`, security headers, reset `CHANGELOG.md`, sinkronisasi `AGENTS.md`).
- **2026-12-03:** Penyelesaian `TSK-IMP-002` (tipe API global, `apiClient`, `formatters` WITA, validator Zod, detektor *magic bytes* gambar, kompresi C1 klien, dan 6 primitif UI *mobile-first*).
- **2026-12-03:** Penyelesaian `TSK-IMP-003` (skema migrasi PostgreSQL 3NF 9 tabel, 2 views rekapitulasi, indeks FK/parsial/GIN, RLS aktif di semua tabel, realtime publication, bucket privat `c1-evidences`, dan tipe `database.ts`).
- **2026-12-03:** Penyelesaian `TSK-IMP-004` (script `scripts/seed-pilkades.ts` untuk 10 kecamatan, 77 desa, 300 calon & operator demo + penambahan `GRANT` eksplisit pada migrasi SQL).

---

## 5. CATATAN KEPUTUSAN & KESEPAKATAN
- **Model Akses Operator Fleksibel (Configurable Auth Mode):** Sistem mendukung 3 mode akses operator yang dapat dipilih/diaktifkan oleh Admin di Pengaturan Sistem tanpa konflik: (1) Username & Password, (2) Kode Akses / PIN Operator, dan (3) Link Khusus Ber-Token (Magic URL), disatukan melalui sesi cookie `pilkades_op_session` terverifikasi di server.
- **Peran Pengguna:** 2 Peran utama (Admin dan Operator lapangan per Desa/TPS), ditambah akses baca publik untuk halaman rekapitulasi.
- **Struktur TPS per Desa:** Maksimal 15 TPS per desa; setiap desa memiliki konfigurasi jumlah TPS masing-masing (1–15) dan kunci unik `(village_id, tps_number)` untuk menjamin nol duplikasi.
- **Transparansi Status Rekap Publik:** Halaman rekap memisahkan tegas **Data Sementara (Belum Terverifikasi)** dan **Data Valid (Terverifikasi Admin)**.
- **Paket Inti Monitoring & Notifikasi Verifikasi Admin:** Verification Inbox (FIFO + badge counter + *Auto-Next*), pembaruan live (Supabase Realtime + smart polling fallback 15s + toast & suara opsional), serta Papan Monitoring Matriks 77 Desa dengan 4 filter cepat dan kotak mini TPS.
- **Granularitas Task Implementasi:** 18 Task Atomik (`TSK-IMP-001` s.d. `TSK-IMP-051`) dengan aturan ketat 1 Task = 1 Modul/Layer = 1 Commit = 1 Handoff.

---

## 6. RISIKO & BLOCKER
- Memerlukan kredensial proyek **Supabase Cloud** (`.env.local`) mulai `TSK-IMP-003` dan `TSK-IMP-004` untuk menerapkan skema migrasi dan seeding 77 desa & 300 calon.

---

## 7. LANGKAH BERIKUTNYA (NEXT STEPS)
1. User menjalankan blok SQL `GRANT` di Supabase SQL Editor, lalu menjalankan `pnpm db:seed` untuk mengisi 77 desa & 300 calon dan melakukan commit `TSK-IMP-004` di GitHub Desktop.
2. Memulai **Stage 5 (Feature Development)** dengan **`TSK-IMP-010`** (*Modul Auth & Audit — Backend API*).
