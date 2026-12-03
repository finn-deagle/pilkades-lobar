---
name: quality-assurance
description: Prosedur operasional untuk mengeksekusi Stage 6 (Quality Assurance & Testing) proyek perangkat lunak berdasarkan standar resmi IEEE Std 730 (Software Quality Assurance Plans) dan IEEE Std 829 (Software and System Test Documentation). Gunakan skill ini saat menyusun rencana pengujian komprehensif, menjalankan pengujian otomatis/manual, mencatat anomali, dan menyusun laporan jaminan mutu.
---

# SOP Jaminan Mutu & Pengujian (Stage 6: Quality Assurance & Testing)

Skill ini memandu Agent dalam merencanakan, melaksanakan, dan mengevaluasi kualitas perangkat lunak secara objektif sebelum rilis, mengacu pada standar resmi di `KB/standards/knowledge-base-sqap-ieee-730.md` dan `KB/standards/knowledge-base-ieee-829.md`.

---

## 1. ALUR KERJA OPERASIONAL AGENT

Ketika Stage 5 (Feature Development) selesai dan User memerintahkan masuk ke Stage 6:

1. **Rekomendasi Model & Persiapan Pengujian:**
   - Tahap ini adalah kategori **High Risk**. Rekomendasikan penggunaan model **Claude Sonnet** untuk ketelitian audit kode dan analisis edge case.
   - Kumpulkan seluruh referensi kebutuhan di `docs/01-planning/REQUIREMENTS.md` (`SRS-FNC-xxx`, `SRS-NFR-xxx`, `SRS-SEC-xxx`).
2. **Ambil Templat Resmi dari `resources/`:**
   - Gunakan `resources/TEST_PLAN.template.md` untuk menghasilkan `docs/04-quality/TEST_PLAN.md`.
   - Gunakan `resources/QA_REPORT.template.md` untuk menghasilkan `docs/04-quality/QA_REPORT.md`.
3. **Penyusunan Rencana Uji & Matriks Keterlacakan (RTM):**
   - Petakan setiap ID kebutuhan menjadi satu atau lebih kasus uji terukur (`TC-xxx`).
   - Tentukan cakupan pengujian: *Unit Testing, Component Integration Testing, API Contract Testing, Security & Validation Testing*.
4. **Eksekusi Pengujian & Audit SQA (IEEE 730 / 829):**
   - Jalankan test runner otomatis jika tersedia (misal: `npm test`, `pytest`, `vitest`).
   - Lakukan inspeksi statis untuk celah keamanan OWASP, penanganan error, validasi input, dan konsistensi TypeScript.
   - Catat setiap bug/anomali yang ditemukan ke dalam tabel *Anomaly Report* dengan tingkat *Severity (1-4)*.
5. **Perbarui Status Proyek:**
   - Perbarui [PROJECT_STATE.md](file:///c:/Users/hayat/Documents/CODING/new_project_setup/PROJECT_STATE.md) ke status `IN_PROGRESS (Stage 6)`.
6. **Kirim Laporan Handoff ke User:**
   - Sajikan laporan ringkas hasil pengujian dan rekomendasi kelayakan rilis (*GO / NO-GO*) untuk direview oleh User.

---

## 2. DAFTAR SUMBER DAYA TEMPLAT

- `resources/TEST_PLAN.template.md` : Templat rencana pengujian berstandar IEEE Std 829 (Scope, Approach, Pass/Fail, RTM Matrix, Test Cases).
- `resources/QA_REPORT.template.md` : Templat laporan hasil pengujian dan jaminan mutu berstandar IEEE Std 829/730 (Executive Summary, Anomaly Report, SQA Compliance, Release Decision).

