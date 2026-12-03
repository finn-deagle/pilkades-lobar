# TEMPLAT PRAKTIS DOKUMENTASI PENGUJIANKAN SYSTEM & SOFTWARE (IEEE Std 829-2008)

Dokumen ini menyediakan templat praktis siap pakai untuk penyusunan dokumentasi pengujian perangkat lunak dan sistem berdasarkan standar **IEEE Std 829-2008**. Templat ini mencakup kerangka kerja baku untuk 10 tipe dokumen pengujian serta dilengkapi dengan *Requirements Traceability Matrix (RTM)*.

---

## DOKUMEN 1: MASTER TEST PLAN (MTP) TEMPLATE

```markdown
# MASTER TEST PLAN (MTP)
**Nama Proyek / Sistem**: [Nama Proyek/Sistem]
**ID Dokumen**: MTP-[PROYEK]-[TAHUN]-V[X.Y]
**Tanggal Terbit**: [YYYY-MM-DD]
**Status**: [Draft / In-Review / Approved]
**Integritas Sistem (Integrity Level)**: [Level 1 / 2 / 3 / 4]

---

### LEMBAR PERSETUJUAN
| Peran | Nama | Jabatan | Tanda Tangan & Tanggal |
| :--- | :--- | :--- | :--- |
| **Test Manager** | [Nama] | QA/Test Manager | |
| **Project Manager** | [Nama] | Project Manager | |
| **System Lead** | [Nama] | Lead System Architect | |
| **Client / Owner** | [Nama] | Product Owner / Client | |

---

### 1. INTRODUCTION
#### 1.1 Document Identifier
* ID Dokumen: MTP-[PROYEK]-V[X.Y]
* Penulis: [Nama/Tim]
* Organisasi: [Nama Perusahaan/Divisi]

#### 1.2 Scope
* **Tujuan**: Memandu keseluruhan aktivitas pengujian sistem [Nama Proyek].
* **Inclusions (Cakupan)**: [Daftar modul, subsistem, antarmuka, dan persyaratan yang diuji].
* **Exclusions (Bukan Cakupan)**: [Daftar komponen atau fitur yang sengaja tidak diuji dalam master plan ini].
* **Asumsi & Batasan**: [Asumsi jadwal, ketersediaan sumber daya, atau batasan lingkungan].

#### 1.3 References
* **External References**: IEEE Std 829-2008, IEEE/EIA Std 12207.0, Undang-Undang/Regulasi Teknis [Nama].
* **Internal References**: System Requirements Specification (SyRS/SRS), Software Quality Assurance Plan (SQAP), Project Management Plan (PMP).

#### 1.4 System Overview and Key Features
* Ringkasan fungsi bisnis dan misi utama sistem.
* Fitur-fitur kunci yang menjadi objek pengujian utama.

#### 1.5 Test Overview
* **1.5.1 Organization**: Struktur organisasi pengujian dan jalur komunikasi/eskalasi.
* **1.5.2 Master Test Schedule**: Milestone utama pengujian berdasar SDLC.
* **1.5.3 Integrity Level Schema**: Pemetaan skema tingkat integritas (Level 1-4) dan penetapan level untuk komponen sistem.
* **1.5.4 Resources Summary**: Kebutuhan personel, perangkat keras, perangkat lunak, dan fasilitas.
* **1.5.5 Responsibilities**: Penanggung jawab utama (*primary*) dan pendukung (*secondary*) untuk setiap tugas pengujian.
* **1.5.6 Tools, Techniques, Methods, and Metrics**: Alat pengujian (misal: Selenium, JMeter, Jira), metode (Black-box, White-box), dan metrik yang diukur.

---

### 2. DETAILS OF THE MASTER TEST PLAN
#### 2.1 Test Processes (per SDLC Phase)
* **2.1.1 Process: Management**: Monitoring rencana, tinjauan manajemen, evaluasi metrik, dan *lessons learned*.
* **2.1.2 Process: Acquisition**: Penilaian kriteria vendor/pemasok dan tes penerimaan komponen luar.
* **2.1.3 Process: Supply**: Penetapan scope lanjutan dan pembaruan rencana.
* **2.1.4 Process: Development**:
  * *Concept*: Tinjauan konsep dan pembuatan *Preliminary Traceability Matrix*.
  * *Requirements*: Tinjauan testabilitas SRS, penyusunan *Acceptance Test Plan* & *System Test Plan*.
  * *Design*: Penyusunan *Acceptance Test Design*, *System Test Design*, *Integration Test Plan/Design*, & *Component Test Plan/Design*.
  * *Implementation*: Pembuatan *Test Cases* & *Procedures*, eksekusi *Unit Test*, TRR (*Test Readiness Review*).
  * *Test*: Eksekusi *Integration Testing*, *System Testing*, & *Acceptance Testing*.
  * *Installation/Checkout*: FCA/PCA, uji instalasi target, dan pembuatan MTR.
* **2.1.5 Process: Operation**: Uji operasional dan validasi kebutuhan pengguna di lingkungan *live*.
* **2.1.6 Process: Maintenance**: Uji regresi (*regression testing*) dan evaluasi pemeliharaan.

#### 2.2 Test Documentation Requirements
* Daftar dokumen pengujian yang wajib dibuat (*LTP, LTD, LTC, LTPr, LTL, AR, LITSR, LTR, MTR*) serta aturan tailoring/penggabungan dokumen.

#### 2.3 Test Administration Requirements
* **2.3.1 Anomaly Resolution**: Prosedur alur kerja pelaporan dan penyelesaian *bugs/defects* (kategori severity 1-5).
* **2.3.2 Task Iteration Policy**: Aturan pengujian ulang (*re-testing*) saat input/kode berubah.
* **2.3.3 Deviation Policy**: Prosedur persetujuan jika terjadi penyimpangan dari rencana MTP.
* **2.3.4 Control Procedures**: Prosedur Manajemen Konfigurasi (CM) untuk hasil dan data tes.
* **2.3.5 Standards, Practices, Conventions**: Standar internal koding, eksekusi tes, dan penulisan laporan.

#### 2.4 Test Reporting Requirements
* Jadwal, format, dan penerima laporan uji (*Interim Status Reports, Level Test Reports, Master Test Report*).

---

### 3. GENERAL
#### 3.1 Glossary
* Istilah teknis dan akronim (misal: SRS, SyRS, MTP, TRR, FCA, PCA).

#### 3.2 Document Change Procedures and History
| Versi | Tanggal | Penulis | Deskripsi Perubahan | Alasan Perubahan |
| :---: | :---: | :--- | :--- | :--- |
| v1.0 | [YYYY-MM-DD] | [Nama] | Rilis Awal Master Test Plan | Base release |
```

---

## DOKUMEN 2: LEVEL TEST PLAN (LTP) TEMPLATE
*(Dapat digunakan untuk Component Test Plan, Component Integration Test Plan, System Test Plan, atau Acceptance Test Plan)*

```markdown
# LEVEL TEST PLAN (LTP) - [SYSTEM / ACCEPTANCE / INTEGRATION / COMPONENT]
**ID Dokumen**: LTP-[LEVEL]-[PROYEK]-V[X.Y]
**Tingkat Pengujian (Test Level)**: [System Test / Acceptance Test / Integration Test]

---

### 1. INTRODUCTION
* **1.1 Document Identifier**: LTP-[LEVEL]-[PROYEK]-V[X.Y]
* **1.2 Scope**: Fitur dan item yang diuji pada tingkatan ini.
* **1.3 References**: MTP-[PROYEK]-V[X.Y], SRS, SyRS.
* **1.4 Level in the Overall Sequence**: Urutan tingkatan tes dalam hirarki uji keseluruhan (dilengkapi diagram alur).
* **1.5 Test Classes and Overall Test Conditions**: Jenis pengujian (Positive testing, Negative testing, Boundary value analysis, Performance, Security).

---

### 2. DETAILS FOR THIS LEVEL OF TEST PLAN
* **2.1 Test Items and Their Identifiers**: Daftar modul/komponen perangkat lunak versi [X.Y] yang diuji.
* **2.2 Test Traceability Matrix**: Referensi silang ke *Requirements Traceability Matrix* (RTM).
* **2.3 Features to be Tested**: Daftar fitur fungsional dan non-fungsional yang diuji pada level ini.
* **2.4 Features Not to be Tested**: Daftar fitur yang tidak diuji beserta alasannya (misal: diuji pada level lain).
* **2.5 Approach**: Metodologi pengujian (Black-box, White-box, Gray-box, Automated vs Manual).
* **2.6 Item Pass/Fail Criteria**: Kriteria kelulusan (misal: 0 Defect Severity 1 & 2, minimal 95% Test Case Passed).
* **2.7 Suspension Criteria & Resumption Requirements**:
  * *Kriteria Penghentian Sementara*: Jika ditemukan blocker Severity 1 yang menghentikan alur utama.
  * *Syarat Pengangkatan Kembali*: Blocker telah diperbaiki dan diverifikasi patch-nya.
* **2.8 Test Deliverables**: *Level Test Design, Level Test Cases, Level Test Procedures, Test Logs, Anomaly Reports, Level Test Report*.

---

### 3. TEST MANAGEMENT
* **3.1 Planned Activities & Tasks**: Urutan tugas pengujian dan pemicu *entry/exit criteria*.
* **3.2 Environment / Infrastructure**: Kebutuhan server tes, basis data uji, perangkat keras, jaringan, dan lisensi alat.
* **3.3 Responsibilities and Authority**: Tim eksekusi tes, peninjau, dan pihak yang berwenang memberikan *sign-off*.
* **3.4 Interfaces Among Parties Involved**: Alur komunikasi antara Tester, Developer, DevOps, dan PM.
* **3.5 Resources and Allocation**: Jumlah jam kerja tester dan fasilitas uji.
* **3.6 Training**: Pelatihan domain aplikasi atau alat bantu pengujian.
* **3.7 Schedules, Estimates, and Costs**: Jadwal terperinci eksekusi tes per siklus.
* **3.8 Risks and Contingencies**:
  * *Risiko 1*: Lingkungan tes tidak stabil. *Mitigasi*: Penyediaan cadangan lingkungan uji terisolasi.

---

### 4. GENERAL
* **4.1 QA Procedures**: Tinjauan kualitas dokumen dan kode.
* **4.2 Metrics**: Persentase kelulusan tes, *defect density*.
* **4.3 Test Coverage**: Target cakupan persyaratkan (*requirement coverage*) atau kode (*code coverage*).
* **4.4 Glossary & 4.5 Document Change History**.
```

---

## DOKUMEN 3: LEVEL TEST DESIGN (LTD) TEMPLATE

```markdown
# LEVEL TEST DESIGN (LTD)
**ID Dokumen**: LTD-[LEVEL]-[FITUR]-V[X.Y]
**Level Pengujian**: [System / Integration / Acceptance]

---

### 1. INTRODUCTION
* **1.1 Document Identifier**: LTD-[LEVEL]-[FITUR]-V[X.Y]
* **1.2 Scope**: Desain arsitektur pengujian untuk modul/fitur [Nama Fitur].
* **1.3 References**: LTP-[LEVEL]-[PROYEK]-V[X.Y].

---

### 2. DETAILS OF THE LEVEL TEST DESIGN
* **2.1 Features to be Tested**: Rincian sub-fitur dan skenario uji yang dirancang.
* **2.2 Approach Refinements**:
  * Spesifikasi teknik analisis (Boundary Value, Equivalence Partitioning, State Transition).
  * Pengelompokan kasus uji ke dalam *Test Suites / Scenarios*.
  * Strategi otomatisasi tes dan penggunaan data uji terpusat.
* **2.3 Test Identification**:
  * **Scenario ID 01**: [Deskripsi Skenario] -> Kasus Uji: LTC-01, LTC-02, LTC-03.
  * **Scenario ID 02**: [Deskripsi Skenario] -> Kasus Uji: LTC-04, LTC-05.
* **2.4 Feature Pass/Fail Criteria**: Kriteria kelulusan khusus untuk kelompok fitur ini.
* **2.5 Test Deliverables**: Berkas skrip uji otomatis dan data masukan.

---

### 3. GENERAL
* **3.1 Glossary & 3.2 Change History**.
```

---

## DOKUMEN 4: LEVEL TEST CASE (LTC) TEMPLATE

```markdown
# LEVEL TEST CASE (LTC) - SPECIFICATION SHEET

**ID Dokumen**: LTC-[MODUL]-V[X.Y]
**Nama Fitur / Modul**: [Nama Fitur/Modul]

---

### KERANGKA DETAIL KASUS UJI (PER TEST CASE)

| ID Kasus Uji | LTC-[MODUL]-[001] |
| :--- | :--- |
| **Nama Kasus Uji** | [Deskripsi singkat pengujian, misal: Validasi Login Pengguna Berhasil] |
| **Tujuan (Objective)** | Memastikan pengguna dengan kredensial valid dapat masuk ke sistem. |
| **Referensi Kebutuhan**| SRS-REQ-[XXX] |
| **Prioritas / Urgency**| [High / Medium / Low] |
| **Ketergantungan (Intercase)**| Harus menjalankan LTC-SETUP-01 terlebih dahulu |

#### Kebutuhan Lingkungan (Environmental Needs)
* **Hardware**: PC / Laptop / Mobile Smartphone.
* **Software**: Browser Chrome Versi Terbaru, App v1.2.0.
* **Data Uji (Test Data)**: Username: `user_test@example.com`, Password: `Password123!`.

#### Masukan & Hasil yang Diharapkan (Inputs & Expected Outcomes)

| Langkah # | Tindakan / Masukan (Input Steps) | Kondisi Prasyarat | Hasil yang Diharapkan (Expected Outcome) |
| :---: | :--- | :--- | :--- |
| 1 | Buka halaman URL `/login` | Koneksi internet aktif | Halaman login tampil lengkap dengan input username & password |
| 2 | Masukkan username `user_test@example.com` dan password `Password123!` | Halaman login terbuka | Teks terisi pada kolom masing-masing dengan karakter password ter-masking |
| 3 | Klik tombol "Masuk" | Kolom terisi | Sistem melakukan verifikasi, mengarahkan ke `/dashboard`, dan menampilkan pesan "Selamat Datang" |

#### Persyaratan Prosedural Khusus
* Pengujian memerlukan pembongkaran cookie browser sebelum eksekusi.
```

---

## DOKUMEN 5: LEVEL TEST PROCEDURE (LTPr) TEMPLATE

```markdown
# LEVEL TEST PROCEDURE (LTPr)
**ID Dokumen**: LTPr-[LEVEL]-[FITUR]-V[X.Y]

---

### 1. INTRODUCTION
* **1.1 Document Identifier**: LTPr-[LEVEL]-[FITUR]-V[X.Y]
* **1.2 Scope**: Instruksi langkah demi langkah pelaksanaan eksekusi tes.
* **1.3 References**: LTC-[MODUL]-V[X.Y].
* **1.4 Relationship to Other Procedures**: Harus dijalankan setelah `LTPr-ENV-SETUP`.

---

### 2. DETAILS OF THE LEVEL TEST PROCEDURE
* **2.1 Inputs, Outputs, and Special Requirements**: Prasyarat lisensi tool, akun akses tes, dan database uji.
* **2.2 Ordered Description of Steps**:
  1. **Log**: Buka alat pencatatan log/test execution tool.
  2. **Setup**: Jalankan script pembersihan database `reset_test_db.sql`.
  3. **Start**: Inisialisasi sesi aplikasi dan buka antarmuka pengujian.
  4. **Proceed**: Jalankan langkah-langkah LTC-01 hingga LTC-N secara berurutan.
  5. **Measurement**: Catat waktu respon transaksi (*response time* dalam milidetik).
  6. **Shutdown**: Hentikan eksekusi jika terjadi kecelakaan teknis (*crash*).
  7. **Restart**: Langkah-langkah titik pemulihan (*checkpoint restart*).
  8. **Stop**: Selesaikan eksekusi kasus uji terakhir.
  9. **Wrap-up**: Simpan file log hasil tes ke repositori.
  10. **Contingencies**: Tindakan penanganan saat terjadi ketiadaan jaringan atau error lingkungan.

---

### 3. GENERAL
* **3.1 Glossary & 3.2 Change History**.
```

---

## DOKUMEN 6: LEVEL TEST LOG (LTL) TEMPLATE

```markdown
# LEVEL TEST LOG (LTL)
**ID Dokumen Log**: LTL-[LEVEL]-[YYYYMMDD]
**Prosedur Terkait**: LTPr-[LEVEL]-[FITUR]-V[X.Y]
**Tester**: [Nama Eksekutor]
**Tanggal & Waktu Eksekusi**: [YYYY-MM-DD HH:MM:SS] s/d [YYYY-MM-DD HH:MM:SS]

---

### 1. GENERAL DESCRIPTION
* **Item yang Diuji**: Build Version [v1.2.0-RC3]
* **Lingkungan Tes**: Server Staging QA (IP: 192.168.1.50)

---

### 2. ACTIVITY AND EVENT ENTRIES

| No | Waktu (HH:MM) | ID Kasus Uji / Prosedur | Status (PASS / FAIL / BLOCKED) | ID Anomali (jika FAIL) | Catatan Eksekusi / Anomali |
| :-: | :-: | :--- | :-: | :-: | :--- |
| 1 | 09:15 | LTC-LOG-01 | **PASS** | - | Login berhasil dalam waktu 1.2 detik |
| 2 | 09:22 | LTC-LOG-02 | **FAIL** | AR-PROYEK-012 | Tombol 'Forgot Password' tidak merespon saat diklik |
| 3 | 09:35 | LTC-LOG-03 | **BLOCKED**| - | Terhalang oleh anomali AR-PROYEK-012 |

---

### 3. GENERAL
* **3.1 Glossary**.
```

---

## DOKUMEN 7: ANOMALY REPORT (AR) TEMPLATE
*(Dokumen Pelaporan Cacat/Defect)*

```markdown
# ANOMALY REPORT (AR) / DEFECT REPORT
**ID Anomali**: AR-[PROYEK]-[NOMOR]
**Tanggal Ditemukan**: [YYYY-MM-DD HH:MM]
**Penemu (Originator)**: [Nama Tester]
**Level Pengujian**: [System Testing / Acceptance Testing]

---

### 1. SUMMARY
* **Judul Anomali**: [Ringkasan singkat masalah, misal: Error 500 saat menyimpan formulir profil]

---

### 2. DETAILS OF THE ANOMALY REPORT
* **2.1 Context**:
  * Modul / Fitur: [Manajemen Profil / Edit Profil]
  * Build / Versi Perangkat Lunak: [v1.2.0-RC3]
  * Referensi Test Case / Log: LTC-PROF-04 / LTL-SYS-20261105
* **2.2 Description of Anomaly**:
  * *Langkah Reproduksi (Steps to Reproduce)*:
    1. Masuk ke halaman Edit Profil `/profile/edit`.
    2. Ubah foto profil dengan file PNG berukuran 2MB.
    3. Klik tombol "Simpan Perubahan".
  * *Hasil Aktual (Actual Result)*: Layar menunjukkan "Internal Server Error 500" dan data tidak tersimpan.
  * *Hasil yang Diharapkan (Expected Result)*: Profil berhasil diperbarui dan muncul notifikasi "Profil Sukses Diperbarui".
  * *Reprodusibilitas*: [Always / Intermittent / Once]
* **2.3 Impact**: Pengguna tidak dapat memperbarui data pribadi.
* **2.4 Urgency / Severity Assessment (IEEE 1044)**:
  * **Severity**: [High / Critical / Medium / Low]
  * **Priority**: [P1 - Urgent / P2 - High / P3 - Normal]
* **2.5 Corrective Action Description** *(Diisi oleh Tim Developer)*:
  * *Penyebab Utama (Root Cause)*: Batas maks unggah file pada server backend belum disesuaikan (default 1MB).
  * *Tindakan Perbaikan*: Mengubah konfigurasi `upload_max_filesize` menjadi 5MB pada `php.ini`.
* **2.6 Status Anomaly**: [Open / Assigned / Fixed / Retested & Closed / Deferred]

---

### 3. GENERAL
* **3.1 Document Change Procedures and History**.
```

---

## DOKUMEN 8: LEVEL INTERIM TEST STATUS REPORT (LITSR) TEMPLATE

```markdown
# LEVEL INTERIM TEST STATUS REPORT (LITSR)
**ID Dokumen**: LITSR-[LEVEL]-[PROYEK]-[PERIODE]
**Periode Laporan**: [YYYY-MM-DD] s/d [YYYY-MM-DD]
**Tingkat Pengujian**: [System Testing]

---

### 1. TEST STATUS SUMMARY
* Ringkasan progres eksekusi tes dibanding target rencana.
* Status Anomali: Total Ditemukan ([X]), Open ([Y]), Fixed ([Z]), Closed ([A]).

---

### 2. METRIK KEMAJUAN PENGUJIANKAN

| Kategori | Direncanakan | Dieksekusi | Lulus (Pass) | Gagal (Fail) | Terhalang (Blocked) | % Selesai |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: |
| **System Fungsional** | 100 | 80 | 72 | 8 | 0 | 80% |
| **System Keamanan** | 20 | 10 | 10 | 0 | 0 | 50% |
| **TOTAL** | **120** | **90** | **82** | **8** | **0** | **75%** |

---

### 3. CHANGES FROM PLANS & RISKS
* Penundaan eksekusi modul pembayaran karena keterlambatan API dari pihak ketiga.
* Penyesuaian jadwal regresi.
```

---

## DOKUMEN 9: LEVEL TEST REPORT (LTR) TEMPLATE

```markdown
# LEVEL TEST REPORT (LTR) - [SYSTEM / ACCEPTANCE TEST]
**ID Dokumen**: LTR-[LEVEL]-[PROYEK]-V[X.Y]
**Tanggal Terbit**: [YYYY-MM-DD]
**Tingkat Pengujian**: [System Test / Acceptance Test]

---

### 1. INTRODUCTION & OVERVIEW
* **1.1 Scope**: Laporan hasil akhir eksekusi pengujian [Level Test].
* **1.2 References**: MTP-[PROYEK], LTP-[LEVEL], AR Master List.

---

### 2. DETAILS OF THE LEVEL TEST REPORT
#### 2.1 Overview of Test Results
* Evaluasi umum terhadap hasil pengujian perangkat lunak versi [v1.2.0].
* Deskripsi lingkungan uji dan dampaknya terhadap eksekusi.

#### 2.2 Detailed Test Results & Metrics
* Total Kasus Uji: [150]
* Lulus (Pass): [145] (96.7%)
* Gagal (Fail): [5] (3.3%)
* Ringkasan Anomali:
  * Resolved Anomalies: [25]
  * Unresolved / Deferred Anomalies: [5] (Semua Severity 4 - Minor Cosmetic)

#### 2.3 Rationale for Decisions
* Keputusan kelulusan didasarkan pada terpenuhinya kriteria `Item Pass Criteria`: 0 Blocker/Critical Defect dan % Pass > 95%.

#### 2.4 Conclusions and Recommendations
* **Rekomendasi Status**: [RECOMMENDED FOR PRODUCTION RELEASE / CONDITIONAL PASS / REJECTED]
* Syarat rilis: Rilis dapat dilakukan dengan kondisi 5 anomali minor diperbaiki pada maintenance patch v1.2.1.

---

### 3. GENERAL
* **3.1 Glossary & 3.2 Change History**.
```

---

## DOKUMEN 10: MASTER TEST REPORT (MTR) TEMPLATE

```markdown
# MASTER TEST REPORT (MTR)
**ID Dokumen**: MTR-[PROYEK]-V[X.Y]
**Proyek / Sistem**: [Nama Proyek/Sistem]
**Tanggal Terbit**: [YYYY-MM-DD]

---

### 1. INTRODUCTION
* **1.1 Scope**: Konsolidasi hasil akhir dari seluruh rangkaian pengujian (*Unit, Integration, System, Acceptance*).
* **1.2 References**: MTP-[PROYEK], LTR-COMP, LTR-INT, LTR-SYS, LTR-ACC.

---

### 2. DETAILS OF THE MASTER TEST REPORT
#### 2.1 Overview of All Aggregate Test Results
* **Ringkasan Aktivitas**: Pengujian telah dilaksanakan sejak [Tanggal Awal] hingga [Tanggal Akhir] mencakup 4 tingkatan tes.
* **Evaluasi Kualitas Rilis**: Penilaian kualitas produk secara keseluruhan berdasar bukti objektif.

#### 2.2 Matriks Agregat Hasil Pengujian

| Level Pengujian | Total Test Cases | Passed | Failed | Open Defects | Status Level |
| :--- | :-: | :-: | :-: | :-: | :---: |
| **Component (Unit)** | 450 | 450 | 0 | 0 | **PASSED** |
| **Integration** | 120 | 120 | 0 | 0 | **PASSED** |
| **System** | 150 | 145 | 5 | 5 (Minor) | **PASSED** |
| **Acceptance** | 50 | 50 | 0 | 0 | **PASSED** |
| **TOTAL AGREGAT** | **770** | **765** | **5** | **5** | **PASSED** |

#### 2.3 Rationale for Decisions
* Alasan penetapan kelayakan rilis sistem ke lingkungan operasional/produksi.

#### 2.4 Conclusions, Recommendations & Lessons Learned
* **Kesimpulan Akhir**: Sistem [Nama Proyek] dinyatakan **READY FOR PRODUCTION RELEASE**.
* **Lessons Learned**:
  1. Integrasi pengujian otomatis pada CI/CD mempercepat pengujian regresi hingga 40%.
  2. Kebutuhan data uji yang realistis harus disiapkan lebih awal pada fase desain.

---

### 3. GENERAL
* **3.1 Glossary & 3.2 Change History**.
```

---

## DOKUMEN SUPLEMEN: REQUIREMENTS TRACEABILITY MATRIX (RTM) TEMPLATE

```markdown
# REQUIREMENTS TRACEABILITY MATRIX (RTM)

| ID Requirements (SRS/SyRS) | Deskripsi Persyaratan | Modul Terkait | ID Level Test Plan (LTP) | ID Test Design (LTD) | ID Test Case (LTC) | ID Test Procedure (LTPr) | Status Tes | ID Anomali (jika ada) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| SRS-REQ-001 | Autentikasi Pengguna Multi-Faktor | Keamanan | LTP-SYS-01 | LTD-SEC-01 | LTC-SEC-001 | LTPr-SEC-01 | **PASSED** | - |
| SRS-REQ-002 | Ekspor Laporan Laba Rugi ke PDF | Pelaporan | LTP-SYS-01 | LTD-REP-02 | LTC-REP-010 | LTPr-REP-02 | **FAILED** | AR-PROYEK-005 |
| SRS-REQ-003 | Pembaruan Profil Mandiri | Pengguna | LTP-SYS-01 | LTD-USR-01 | LTC-USR-004 | LTPr-USR-01 | **PASSED** | - |
```

---
*Templat ini disiapkan berdasarkan standar IEEE Std 829-2008 dan siap disesuaikan untuk kebutuhan proyek pengembangan sistem.*
