---
name: implementation-planning
description: Prosedur operasional untuk mengeksekusi Stage 3 (Implementation Planning) proyek perangkat lunak. Gunakan skill ini saat menyusun rencana pengerjaan task bertahap, kamus pola acuan kode (Golden Code Templates), blueprint fungsi reusable global, dan panduan pengembangan mandiri bagi User.
---

# SOP Perencanaan Implementasi (Stage 3: Implementation Planning)

Skill ini memandu Agent dalam menyusun rencana implementasi detail sebelum baris kode aplikasi ditulis, sekaligus merumuskan **Kamus Pengembangan Mandiri (Golden Code Templates & Reusable Utilities Blueprint)** di dalam `docs/03-implementation/IMPLEMENTATION_PLAN.md`.

---

## 1. ALUR KERJA OPERASIONAL AGENT

Ketika Stage 2 (System Architecture & UI/UX Design) telah berstatus `APPROVED`:

1. **Analisis Kebutuhan Implementasi:**
   - Evaluasi arsitektur di `docs/02-architecture/` (C4 Model, skema database, kontrak API, dan wireframe UI/UX).
   - Identifikasi dependensi antarmodul dan urutan pengerjaan yang paling aman (*bottom-up* atau *tracer bullet*).
2. **Ambil Templat Resmi dari `resources/`:**
   - Gunakan `resources/IMPLEMENTATION_PLAN.template.md` sebagai dasar pembuatan `docs/03-implementation/IMPLEMENTATION_PLAN.md`.
3. **Penyusunan Rencana & Kamus Pengembangan:**
   - **Klausul Reusable Utilities:** Definisikan fungsi-fungsi utilitas global yang akan dipakai di seluruh aplikasi (API client, formatters, validation, alerts).
   - **Klausul Golden Code Templates:** Rancang contoh kode acuan lengkap (1 modul backend dan 1 modul frontend) yang teruji, terstruktur, dan siap dicopy-paste User saat ingin menambah fitur sendiri.
   - **Klausul Task Breakdown:** Pecah pekerjaan menjadi task-task atomik berukuran kecil (pisahkan alur Database $\to$ Backend/Logic $\to$ Frontend UI, dilarang menggabungkan seluruh modul ke dalam 1 task raksasa) dengan ID penomoran unik `TSK-IMP-xxx`, mencantumkan path file yang dibuat/diubah, dependensi, kriteria verifikasi, dan **Target Git Commit (Conventional Commits)** siap salin.
   - **Klausul Single-Task Execution:** Tegaskan protokol bahwa 1 Task ID = 1 Siklus Koding = 1 Git Commit, dan Agent dilarang mengeksekusi lebih dari 1 Task ID dalam satu giliran tanpa persetujuan User.
4. **Perbarui Status Proyek:**
   - Perbarui [PROJECT_STATE.md](file:///c:/Users/hayat/Documents/CODING/new_project_setup/PROJECT_STATE.md) ke status `IN_PROGRESS (Stage 3)`.
5. **Kirim Laporan Handoff ke User:**
   - Kirim laporan ringkas rencana implementasi beserta kamus kodenya, lalu minta persetujuan User sebelum masuk ke Stage 4 (Setup & Scaffolding).

---

## 2. DAFTAR SUMBER DAYA TEMPLAT

- `resources/IMPLEMENTATION_PLAN.template.md` : Templat rencana kerja terperinci yang mencakup klausul Golden Code Templates, Reusable Utilities, dan Task Breakdown.

