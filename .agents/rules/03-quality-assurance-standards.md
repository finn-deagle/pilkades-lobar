# Aturan Jaminan Mutu & Pengujian: Standar IEEE 730 (SQAP) & IEEE 829

**Referensi Utama:**  
- `KB/standards/knowledge-base-sqap-ieee-730.md` & `KB/standards/template-sqap-ieee-730.md`  
- `KB/standards/knowledge-base-ieee-829.md` & `KB/standards/template-ieee-829-test-documentation.md`  
**Status:** Wajib (Mandatory)  
**Tahap Terkait:** Stage 6 (Quality Assurance & Testing)

---

## 1. PEMBAGIAN DOKUMEN DELIVERABLE STAGE 6

Pada tahap QA, Agent wajib menghasilkan 2 dokumen inti di folder `docs/04-quality/`:

1. **`TEST_PLAN.md` (IEEE Std 829-2008 Test Plan & Specifications):**
   - Menetapkan cakupan pengujian (*Scope*), pendekatan pengujian (*Unit, Component Integration, System, & Security/Validation Testing*).
   - Menyertakan **Requirements Traceability Matrix (RTM)**: Setiap kasus uji (*Test Case ID: `TC-xxx`*) wajib merujuk ke ID kebutuhan fungsional (`SRS-FNC-xxx`), antarmuka (`SRS-INT-xxx`), atau keamanan (`SRS-SEC-xxx`).
   - Menetapkan kriteria kelulusan objektif (*Pass/Fail Criteria*) dan kriteria penghentian (*Suspension/Resumption Criteria*).
2. **`QA_REPORT.md` (IEEE Std 829 Test Summary Report & IEEE Std 730 SQA Audit):**
   - Ringkasan agregat eksekusi uji: Total tes yang direncanakan, dieksekusi, lulus, dan gagal.
   - **Tabel Pelaporan Cacat (*Anomaly / Defect Report*):** Klasifikasi bug berdasarkan tingkat keparahan (*Severity 1: Blocker/Critical, Severity 2: Major, Severity 3: Minor, Severity 4: Trivial*).
   - **Audit Kepatuhan SQA (IEEE 730):** Verifikasi kepatuhan standar kode (*coding conventions, linting, type safety*), integritas database, dan mitigasi risiko keamanan OWASP.
   - **Rekomendasi Kelayakan Rilis (*Release Recommendation*):** Pernyataan objektif *GO / NO-GO to Release* berdasarkan kriteria *zero critical defects*.

---

## 2. ATURAN INTEGRITAS PENGUJIAN (MANDATORY RULES)

1. **Laporan Berbasis Bukti Nyata (*Evidence-Based Reporting*):**
   - Dilarang keras melaporkan bahwa pengujian berhasil jika pengujian tersebut belum dijalankan secara nyata melalui terminal/runner pengujian.
   - Pisahkan secara tegas antara **pengujian otomatis yang benar-benar dieksekusi** (*Executed Automated Tests*) dengan **analisis statis/inspeksi kode manual** (*Static Code Inspection*).
2. **Keterlacakan Ganda (*Bidirectional Traceability*):**
   - Tidak boleh ada kasus uji yang tidak memiliki sumber kebutuhan yang jelas di SRS.
   - Setiap anomali/bug yang ditemukan harus ditautkan ke Test Case dan ID kebutuhan yang dilanggar.
3. **Penyelesaian Blocker Sebelum Rilis:**
   - Aplikasi DILARANG dinyatakan siap rilis (Stage 7) jika masih terdapat cacat *Severity 1 (Critical/Blocker)* atau *Severity 2 (Major)* yang belum diperbaiki dan diverifikasi ulang (*re-tested*).

