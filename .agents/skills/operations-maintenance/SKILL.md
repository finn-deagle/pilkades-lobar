---
name: operations-maintenance
description: Prosedur operasional untuk mengeksekusi Stage 7 (Finalization, Handover & Release), dokumentasi pengguna akhir berbasis IEEE Std 1063-2001, dan pemeliharaan perangkat lunak pasca-rilis berbasis IEEE Std 1219-1998. Gunakan skill ini saat menyusun panduan operasional (OPERATIONS.md), panduan pengguna (USER_MANUAL.md), prosedur Modification Request (MR), analisis dampak (Impact Analysis), dan strategi rilis.
---

# SOP Operasional, Dokumentasi Pengguna & Pemeliharaan (Stage 7 & Pasca-Rilis)

Skill ini memandu Agent dalam merampungkan dokumentasi operasional sistem, prosedur deployment, penyusunan dokumentasi pengguna akhir (*Software User Documentation* berbasis **IEEE Std 1063-2001**), dan rencana pemeliharaan perangkat lunak jangka panjang (*Software Maintenance Plan* - SMP berbasis **IEEE Std 1219-1998**) mengacu pada `KB/standards/knowledge-base-ieee-1219-software-maintenance.md` dan `KB/standards/knowledge-base-ieee-1063-user-documentation.md`.

---

## 1. ALUR KERJA OPERASIONAL AGENT

Ketika Stage 6 (QA & Testing) telah disetujui (*GO FOR RELEASE*) dan User memerintahkan masuk ke Stage 7:

1. **Penyusunan Rencana Operasional & Pemeliharaan (IEEE Std 1219):**
   - Gunakan `resources/OPERATIONS.template.md` untuk menghasilkan `docs/05-operations/OPERATIONS.md`.
   - Tetapkan prosedur penanganan insiden bug (Corrective), penambahan fitur baru (Perfective), dan upgrade dependensi (Adaptive).

2. **Penyusunan Panduan Pengguna Berstandar (IEEE Std 1063-2001):**
   - Gunakan `resources/USER_MANUAL.template.md` untuk menyusun `docs/05-operations/USER_MANUAL.md`.
   - Pisahkan secara tegas antara **Instructional Mode** (langkah pengerjaan tugas imperatif, hasil yang diharapkan, tutorial) dan **Reference Mode** (katalog elemen UI, shortcut, pesan kesalahan & solusi pemulihan).
   - Pastikan informasi kritis (*Warning, Caution, Note*) disajikan sebelum langkah kerja yang bersangkutan.

3. **Penyusunan Dokumentasi Pengembang & Rilis:**
   - Susun `README.md` di root untuk pengembang/sysadmin (arsitektur nyata, instalasi dependensi, variabel lingkungan, cara menjalankan app).
   - Susun `docs/05-operations/DEPLOYMENT_PLAN.md` (checklist go-live dan konfigurasi production environment).

4. **Kompilasi Otomatis Changelog & Rilis Versi (Keep a Changelog & SemVer):**
   - Jalankan `git log --oneline` untuk menganalisis seluruh commit Conventional Commits sejak rilis sebelumnya.
   - Petakan commit secara otomatis ke dalam kategori resmi: `Added` (dari feat), `Fixed` (dari fix), `Security` (dari sec), dan `Changed` (dari perf/refactor) mengacu pada `KB/standards/knowledge-base-changelog-semver.md`.
   - Perbarui `CHANGELOG.md` di root dengan mengonversi isi `## [Unreleased]` menjadi judul rilis resmi bertanggal (misal: `## [1.0.0] - YYYY-MM-DD`).
   - Perbarui `PROJECT_STATE.md` ke status `RELEASED (v1.0.0)`.

5. **Kirim Laporan Handoff Akhir ke User:**
   - Sajikan laporan ringkas penyelesaian proyek dan serahkan kontrol penuh kepada User sesuai template handoff.

---

## 2. DAFTAR SUMBER DAYA TEMPLAT

- `resources/README.template.md` : Templat panduan instalasi, arsitektur, dan eksekusi aplikasi baru untuk pengembang/penguji.
- `resources/CHANGELOG.template.md` : Templat changelog bersih untuk proyek baru berstandar Keep a Changelog v1.1.0 & SemVer 2.0.0.
- `resources/OPERATIONS.template.md` : Templat panduan operasional dan pemeliharaan sistem berstandar IEEE Std 1219 (Maintenance Plan, SLA Prioritas, Prosedur Analisis Dampak, dan Strategi Backup/Restore).
- `resources/USER_MANUAL.template.md` : Templat panduan pengguna berstandar IEEE Std 1063-2001 (Instructional Mode tugas kerja, Reference Mode elemen UI & Error Catalog, Warning/Caution placement, dan Indexing).
