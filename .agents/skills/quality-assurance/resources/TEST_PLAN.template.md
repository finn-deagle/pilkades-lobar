# Master & System Test Plan (IEEE Std 829-2008 Standard)

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** IEEE Std 829-2008 (Software and System Test Documentation)  
**Dokumen Kebutuhan (Induk):** [REQUIREMENTS.md](../01-planning/REQUIREMENTS.md)  
**Tingkat Integritas Sistem (Integrity Level):** [Level 1 / 2 / 3 / 4]  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. PENDAHULUAN & RUANG LINGKUP (INTRODUCTION & SCOPE)

### 1.1 Tujuan Rencana Pengujian
[Jelaskan tujuan pengujian: memverifikasi bahwa implementasi perangkat lunak memenuhi seluruh spesifikasi fungsional, non-fungsional, dan keamanan di Stage 1 serta arsitektur di Stage 2.]

### 1.2 Cakupan Pengujian (Test Scope)
- **Komponen yang Diuji (*Features to be Tested*):**
  - [Modul Bisnis 1: Backend API & Frontend UI]
  - [Modul Bisnis 2: Alur Transaksi & Validasi Data]
  - [Modul Keamanan: Autentikasi, RBAC, dan Sanitasi Input]
- **Komponen yang Tidak Diuji (*Features Not to be Tested*):**
  - [Sistem eksternal pihak ketiga di luar batas kontrol proyek, misal server gateway publik].

---

## 2. METODOLOGI & TINGKATAN PENGUJIAN (APPROACH & TEST LEVELS)

1. **Unit Testing:** Menguji logika fungsi terisolasi (fungsi kalkulasi, validasi data, dan utility helper) menggunakan test runner otomatis.
2. **Component Integration Testing:** Menguji integrasi antara Controller, Service, Repository, dan koneksi Database.
3. **API Contract & Endpoint Testing:** Memverifikasi kesesuaian response payload dan HTTP status code terhadap `API_SPECIFICATION.md`.
4. **End-to-End (E2E) / System Testing:** Menguji alur interaksi pengguna dari layar UI hingga ke penyimpanan database berdasarkan skenario User Story.
5. **Security & Vulnerability Testing:** Pemeriksaan sanitasi injeksi (SQLi, XSS), otorisasi RBAC (akses tanpa hak harus 403 Forbidden), dan proteksi CSRF.

---

## 3. KRITERIA KELULUSAN & PENGHENTIAN (PASS/FAIL CRITERIA)

### 3.1 Kriteria Kelulusan Pengujian (*Pass/Fail Criteria*)
- **Tingkat Kelulusan Test Case:** Minimal $95\%$ dari seluruh test case yang dieksekusi berstatus `PASSED`.
- **Nol Cacat Kritis (*Zero Critical Defects*):** Tidak boleh ada cacat *Severity 1 (Blocker/Crash)* atau *Severity 2 (Major Data Inconsistency)* yang tersisa tanpa resolusi.

### 3.2 Kriteria Penghentian Sementara & Dimulai Kembali (*Suspension & Resumption*)
- **Penghentian Sementara (*Suspension*):** Pengujian dihentikan sementara jika ditemukan bug kritis yang menyebabkan server crash atau merusak database pengujian sehingga alur pengujian lain tidak dapat dijalankan.
- **Dimulai Kembali (*Resumption*):** Pengujian dilanjutkan setelah perbaikan (patch) diterapkan dan lulus uji verifikasi regresi awal.

---

## 4. REQUIREMENTS TRACEABILITY MATRIX (RTM)

Matriks keterlacakan antara ID Kebutuhan (Stage 1) dengan Kasus Uji (Test Case):

| ID Kebutuhan SRS | Deskripsi Kebutuhan | ID Kasus Uji | Tingkat Uji | Prioritas |
|---|---|---|---|---|
| `SRS-FNC-001` | [Nama Kebutuhan Fungsional 1] | `TC-FNC-001` | Unit / Integration | High |
| `SRS-FNC-002` | [Nama Kebutuhan Fungsional 2] | `TC-FNC-002` | System / UI | High |
| `SRS-SEC-001` | Proteksi Sanitasi Input & XSS | `TC-SEC-001` | Security | High |
| `SRS-SEC-003` | Otorisasi RBAC Antarperan | `TC-SEC-002` | Security / API | High |
| `SRS-NFR-001` | Batas Waktu Respon API $\le 1\text{ detik}$ | `TC-PERF-001`| Performance | Medium |

---

## 5. SPESIFIKASI DETAIL KASUS UJI (LEVEL TEST CASES - LTC)

### Modul: [Nama Modul 1]

#### TC-FNC-001: [Judul Kasus Uji, misal: Validasi Alur Input Sukses]
- **Referensi SRS:** `SRS-FNC-001`
- **Tipe Uji:** Positive Testing / Functional
- **Prasyarat (*Preconditions*):** [Kondisi sistem atau data yang harus ada sebelum tes dimulai]
- **Langkah Pengujian (*Step-by-Step*):**
  1. [Langkah 1: Masukkan data valid...]
  2. [Langkah 2: Tekan tombol aksi / kirim request...]
- **Hasil yang Diharapkan (*Expected Result*):** [Sistem memproses data dan menghasilkan status sukses/data baru tersimpan]
- **Status Akhir:** `[PASSED / FAILED / PENDING]`

#### TC-FNC-002: [Judul Kasus Uji, misal: Penolakan Input Tidak Valid]
- **Referensi SRS:** `SRS-FNC-001`
- **Tipe Uji:** Negative Testing / Error Handling
- **Prasyarat:** [Kondisi sistem]
- **Langkah Pengujian:**
  1. [Langkah 1: Masukkan input kosong atau format salah...]
  2. [Langkah 2: Kirim permintaan...]
- **Hasil yang Diharapkan:** [Sistem menolak dan menampilkan pesan validasi yang jelas tanpa crash]
- **Status Akhir:** `[PASSED / FAILED / PENDING]`

---

## 6. LINGKUNGAN PENGUJIAN (TEST ENVIRONMENT & TOOLS)

- **Test Runner:** [Jest / Vitest / Pytest / Supertest]
- **Database Uji:** [SQLite in-memory / Dedicated Test Database lokal]
- **Browser Uji (untuk UI):** [Chrome Headless / Playwright / Manual Verification]
- **Data Uji (*Test Fixtures*):** Data tiruan (*mock data*) yang diisolasi dari data produksi.

