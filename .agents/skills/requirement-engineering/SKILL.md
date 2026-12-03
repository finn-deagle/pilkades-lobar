---
name: requirement-engineering
description: Prosedur operasional untuk mengeksekusi Stage 1 (Discovery & Requirements) proyek perangkat lunak berbasis standar resmi IEEE 1233 (SyRS) dan IEEE 830 (SRS). Gunakan skill ini saat menggali ide pengguna, menyusun spesifikasi kebutuhan sistem, dan menyusun user stories terstruktur.
---

# SOP Rekayasa Kebutuhan (Stage 1: Discovery & Requirements)

Skill ini memandu Agent dalam menerjemahkan ide mentah dari Project Owner (User) menjadi spesifikasi kebutuhan formal yang siap direview, mengacu pada `KB/standards/knowledge-base-ieee-1233-830.md` dan `KB/standards/knowledge-base-desain-sistem-iso-9241-210.md`.

---

## 1. ALUR KERJA OPERASIONAL AGENT

Ketika User memberikan ide atau instruksi untuk memulai proyek:

1. **Inisialisasi Tata Kelola Proyek Baru (Jika Memulai Proyek Baru):**
   - Reset `PROJECT_STATE.md` di root menggunakan `resources/PROJECT_STATE.template.md` agar log master framework tidak terbawa.
   - Pastikan file `.gitattributes` ada di root proyek dengan aturan `merge=ours` (mengacu pada `KB/standards/knowledge-base-upstream-sync-gitattributes.md` dan `RULE-GIT-002`) agar file identitas proyek lokal tidak tertimpa saat sync upstream di masa depan.
2. **Analisis Ide Awal:**
   - Identifikasi tujuan bisnis, pengguna target, dan masalah utama yang ingin diselesaikan.
   - Ajukan pertanyaan klarifikasi jika ide masih ambigu (hindari berasumsi sepihak).
3. **Ambil Templat Resmi dari `resources/`:**
   - Gunakan `resources/SCOPE.template.md` sebagai dasar pembuatan `docs/01-planning/SCOPE.md`.
   - Gunakan `resources/REQUIREMENTS.template.md` sebagai dasar pembuatan `docs/01-planning/REQUIREMENTS.md`.
   - Gunakan `resources/USER_STORIES.template.md` sebagai dasar pembuatan `docs/01-planning/USER_STORIES.md`.
   - Gunakan `resources/CONTEXT_OF_USE.template.md` sebagai dasar pembuatan `docs/01-planning/CONTEXT_OF_USE.md`.
3. **Isi Dokumen Berdasarkan Ide Proyek Asli:**
   - Terapkan penomoran ID unik: `SRS-FNC-xxx`, `SRS-NFR-xxx`, `SRS-INT-xxx`, `SRS-SEC-xxx`.
   - Pastikan spesifikasi **bebas dari detail desain internal** (jangan sebutkan arsitektur modul/kelas/algoritma internal sebelum Stage 2).
   - Pastikan setiap fungsi memiliki kriteria penerimaan (*Acceptance Criteria*) yang dapat diuji secara objektif (*verifiable*).
4. **Perbarui Status Proyek:**
   - Perbarui [PROJECT_STATE.md](file:///c:/Users/hayat/Documents/CODING/new_project_setup/PROJECT_STATE.md) ke status `IN_PROGRESS (Stage 1)`.
5. **Kirim Laporan Handoff ke User:**
   - Gunakan format pelaporan terstandar di [AGENTS.md](file:///c:/Users/hayat/Documents/CODING/new_project_setup/AGENTS.md#L140) dan minta persetujuan User.

---

## 2. DAFTAR SUMBER DAYA TEMPLAT

Templat dokumen baku terletak di folder pendukung skill ini:
- `resources/PROJECT_STATE.template.md` : Templat bersih papan status proyek baru (mereset log master saat inisialisasi aplikasi).
- `resources/SCOPE.template.md` : Templat spesifikasi kebutuhan tingkat sistem makro (IEEE 1233 SyRS).
- `resources/REQUIREMENTS.template.md` : Templat spesifikasi kebutuhan tingkat perangkat lunak (IEEE 830 SRS).
- `resources/USER_STORIES.template.md` : Templat user stories dengan kriteria penerimaan Gherkin (Given-When-Then).
- `resources/CONTEXT_OF_USE.template.md` : Templat spesifikasi konteks penggunaan dan rencana HCD (ISO 9241-210).

