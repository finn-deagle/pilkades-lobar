# Project State

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Terakhir Diperbarui:** 2026-12-03  
**Stage Saat Ini:** Stage 2 - System Architecture & UI/UX Design  
**Status Approval:** IN_PROGRESS  

---

## 1. IKHTISAR PROYEK
- **Deskripsi:** Aplikasi web *mobile-first* untuk menginputkan rekap perolehan suara Pilkades per TPS di setiap desa Kabupaten Lombok Barat (77 desa, 300 calon berdasarkan data referensi awal), disertai unggah bukti foto Form C1, alur verifikasi berjenjang oleh Admin, penjadwalan/penguncian masa input, serta dasbor rekapitulasi sementara/valid dan daftar pemenang per desa untuk Admin maupun Publik.
- **Tech Stack:** Next.js (App Router + TypeScript), Supabase (PostgreSQL 16, Auth, Private Storage), Tailwind CSS, Vercel (`sin1`).

---

## 2. STATUS SIKLUS PENGEMBANGAN (7 TAHAPAN)

| Stage | Nama Tahapan | Status | Deliverable Utama | Tanggal Selesai |
|---|---|---|---|---|
| Stage 1 | Discovery & Requirements | DONE | `docs/01-planning/REQUIREMENTS.md`, `SCOPE.md`, `USER_STORIES.md`, `CONTEXT_OF_USE.md` | 2026-12-03 |
| Stage 2 | System Architecture & UI/UX Design | IN_PROGRESS | `docs/02-architecture/ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `UI_UX_DESIGN.md` | - |
| Stage 3 | Implementation Planning | PENDING | `docs/03-implementation/IMPLEMENTATION_PLAN.md` | - |
| Stage 4 | Project Setup & Scaffolding | PENDING | Baseline runnable project di `src/` | - |
| Stage 5 | Feature Development | PENDING | Source code aplikasi di `src/` | - |
| Stage 6 | Quality Assurance & Testing | PENDING | `docs/04-quality/TEST_PLAN.md`, `QA_REPORT.md` | - |
| Stage 7 | Finalization & Release | PENDING | `README.md`, `CHANGELOG.md`, `USER_MANUAL.md` | - |

---

## 3. PROGRES MODUL & TASK AKTIF (WORK IN PROGRESS)
- **Modul Aktif:** System Architecture & UI/UX Design (Stage 2)
- **Task Aktif:** Penyusunan Arsitektur C4, Skema 3NF, Kontrak API, Keamanan RBAC/RLS, dan Desain UI/UX Mobile-First
- **Estimasi / Status Progres:** Seluruh 5 dokumen Stage 2 siap direview Project Owner

---

## 4. LOG PROGRES SESI & HARIAN (PROGRESS LOG)
- **2026-12-03:** Inisialisasi proyek baru Sistem Rekapitulasi Pilkades Lombok Barat dan penyelesaian Stage 1 (Discovery & Requirements).
- **2026-12-03:** Penyusunan seluruh draf deliverable Stage 2 (`ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `UI_UX_DESIGN.md`) termasuk integrasi Paket Inti Monitoring & Notifikasi Verifikasi Admin.

---

## 5. CATATAN KEPUTUSAN & KESEPAKATAN
- **Model Akses Operator Fleksibel (Configurable Auth Mode):** Sistem mendukung 3 mode akses operator yang dapat dipilih/diaktifkan oleh Admin di Pengaturan Sistem tanpa konflik: (1) Username & Password, (2) Kode Akses / PIN Operator, dan (3) Link Khusus Ber-Token (Magic URL), disatukan melalui sesi cookie `pilkades_op_session` terverifikasi di server.
- **Peran Pengguna:** 2 Peran utama (Admin dan Operator lapangan per Desa/TPS), ditambah akses baca publik untuk halaman rekapitulasi.
- **Struktur TPS per Desa:** Maksimal 15 TPS per desa; setiap desa memiliki konfigurasi jumlah TPS masing-masing (1–15) dan kunci unik `(village_id, tps_number)` untuk menjamin nol duplikasi.
- **Transparansi Status Rekap Publik:** Halaman rekap memisahkan tegas **Data Sementara (Belum Terverifikasi)** dan **Data Valid (Terverifikasi Admin)**.
- **Paket Inti Monitoring & Notifikasi Verifikasi Admin:** Menggunakan kombinasi Verification Inbox (FIFO + badge counter + *Auto-Next*), pembaruan live (Supabase Realtime + smart polling fallback 15s + toast & suara opsional), serta Papan Monitoring Matriks 77 Desa dengan 4 filter cepat dan kotak mini TPS.

---

## 6. RISIKO & BLOCKER
- Tidak ada blocker saat ini.

---

## 7. LANGKAH BERIKUTNYA (NEXT STEPS)
1. Review dan persetujuan Project Owner terhadap dokumen Stage 2 (*Review Gate Stage 2*).
2. Melanjutkan ke Stage 3 (Implementation Planning) setelah mendapat status `APPROVED`.
