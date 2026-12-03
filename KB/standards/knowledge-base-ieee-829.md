# KNOWLEDGE BASE: SOFTWARE AND SYSTEM TEST DOCUMENTATION (IEEE Std 829-2008)

Dokumen *Knowledge Base* ini menyajikan panduan komprehensif mengenai **IEEE Std 829-2008** (*IEEE Standard for Software and System Test Documentation*). Standar ini menetapkan kerangka kerja baku untuk proses, aktivitas, tugas, dan dokumentasi pengujian sistem berbasis perangkat lunak (*software-based systems*) di seluruh siklus hidup pengembangan sistem (SDLC).

---

## 1. PENDAHULUAN & RUANG LINGKUP STANDAR (IEEE Std 829-2008)

### 1.1 Ruang Lingkup dan Definisi Sistem
* **Cakupan Sistem**: Berlaku untuk sistem berbasis perangkat lunak (*software-based systems*), perangkat lunak komputer, perangkat keras (*hardware*), serta antarmuka di antaranya.
* **Jenis Perangkat Lunak**: Meliputi perangkat lunak yang sedang dikembangkan, dipelihara, diakuisisi, maupun yang digunakan kembali (*reused*), termasuk *Commercial Off-The-Shelf* (COTS), *Government Off-The-Shelf* (GOTS), *Non-Developmental Items* (NDI), *firmware*, *microcode*, dan dokumentasi pendukung.
* **Tujuan Pengujian**:
  1. Menentukan apakah hasil dari suatu aktivitas siklus hidup sesuai dengan persyaratan (*conformance to requirements* / Verifikasi).
  2. Memastikan produk memenuhi tujuan penggunaan dan kebutuhan pengguna (*satisfies intended use and user needs* / Validasi).
  3. Menyediakan bukti objektif (*objective data*) mengenai kualitas sistem untuk mendukung keputusan bisnis rilis produk.
  4. Mendeteksi cacat/anomali secara dini guna meminimalkan biaya dan dampak jadwal.

### 1.2 Evolusi dari IEEE Std 829-1998 ke IEEE Std 829-2008
Edisi 2008 melakukan penyempurnaan signifikan dibandingkan edisi 1998:
1. **Pergeseran Berbasis Proses (*Process-Focused*)**: Berubah dari pendekatan murni berbasis dokumen menjadi berbasis proses yang diselaraskan dengan IEEE/EIA Std 12207.0.
2. **Pengenalan Software Integrity Levels**: Menghubungkan tingkat kritisitas perangkat lunak dengan jumlah dan ketatnya (*rigor*) tugas pengujian serta dokumentasi yang dipersyaratkan.
3. **Dokumen Baru yang Ditambahkan**:
   * *Master Test Plan (MTP)*: Untuk mengelola keseluruhan program pengujian lintas level/proyek.
   * *Level Interim Test Status Report (LITSR)*: Laporan status berkala selama eksekusi tes.
   * *Master Test Report (MTR)*: Konsolidasi hasil akhir dari berbagai *Level Test Reports*.
4. **Pendekatan Pemilihan Konten Dokumentasi**: Menyediakan prosedur tailoring eksplisit untuk menambah, menggabungkan, atau meniadakan topik/dokumen berdasarkan kebutuhan proyek.

---

## 2. KONSEP SOFTWARE & SYSTEM INTEGRITY LEVELS

Tingkat integritas (*Integrity Level*) menyatakan tingkat kepentingannya suatu perangkat lunak atau fitur bagi pemangku kepentingan (didasarkan pada risiko, keselamatan, kompleksitas, kinerja, atau dampak kegagalan).

### 2.1 Skema Tingkat Integritas Berbasis Konsekuensi (4-Level Scheme)

| Level | Kategori | Deskripsi Konsekuensi Kegagalan | Dampak & Mitigasi |
| :---: | :---: | :--- | :--- |
| **Level 4** | **Catastrophic** | Kegagalan mengakibatkan kehilangan nyawa manusia, kegagalan total misi, kerusakan lingkungan berat, atau kerugian finansial/sosial yang sangat besar. | **Tidak ada mitigasi yang memungkinkan.** Pengujian harus dilakukan dengan intensitas dan rigor tertinggi. |
| **Level 3** | **Critical** | Kegagalan menyebabkan cedera permanen, kerusakan mayor pada sistem, degradasi fungsi utama, atau kerugian finansial/sosial yang signifikan. | Mitigasi parsial hingga penuh dimungkinkan. |
| **Level 2** | **Marginal** | Kegagalan menyebabkan cedera ringan, hilangnya fungsi sekunder, atau dampak finansial/sosial yang moderat. | Mitigasi lengkap dimungkinkan. |
| **Level 1** | **Negligible** | Kegagalan hanya berdampak minimal/ketidaknyamanan operator tanpa mempengaruhi kinerja utama sistem. | Mitigasi tidak diperlukan. |

*Catatan*: Stakeholder dapat menambahkan **Level 0 (Not Applicable)** untuk komponen yang kegagalannya tidak memberikan konsekuensi sama sekali terhadap operasional sistem.

### 2.2 Implikasi Integrity Level terhadap Pengujian & Dokumentasi
* **Higher Integrity (Level 3 & 4)**: Membutuhkan cakupan pengujian (*test coverage*) yang lebih luas, teknik pengujian formal (*white-box*, analisis independen), pendelegasian tim uji independen, serta dokumentasi pengujian yang lengkap dan terpisah (*MTP, LTP, LTD, LTC, LTPr, LTL, AR, LITSR, LTR, MTR*).
* **Lower Integrity (Level 1 & 2)**: Mengizinkan penggabungan dokumen (misalnya menggabungkan LTD, LTC, dan LTPr), penyederhanaan cakupan, atau fokus pada *Component Integration* dan *System Testing* saja.

---

## 3. PROSES PENGUJIANKAN DALAM SIKLUS HIDUP (SDLC PROCESSES)

Sesuai IEEE/EIA Std 12207.0, pengujian dijalankan sejajar (*in parallel*) dengan 6 proses utama siklus hidup:

```
[SDLC Processes & Testing Tasks]
├── 1. Process Management ──> Penyusunan MTP, Monitoring, Evaluasi Metrik, Lessons Learned
├── 2. Process Acquisition ─> Penilaian Persyaratan Sistem, Kriteria Kontrak Vendor/Supplier
├── 3. Process Supply ──────> Penentuan Scope Tes, Identifikasi Integrity Level & Metrik
├── 4. Process Development
│   ├── Concept ───────────> Review Konsep, Preliminary Traceability Matrix
│   ├── Requirements ──────> Verification of SRS/IRS Testability, Acceptance & System Test Plan
│   ├── Design ────────────> Acceptance/System Test Design, Integration & Component Test Plan
│   ├── Implementation ────> Test Cases & Procedures Generation, Unit Test Execution & Review
│   ├── Test ──────────────> Component Integration, System & Acceptance Test Execution
│   └── Installation/Chk ──> Audit Konfigurasi (FCA/PCA), Installation Test & MTR
├── 5. Process Operation ───> Evaluation of Operating Procedures & Operational Testing
└── 6. Process Maintenance ─> Retesting/Regression Testing, Revision of Testware, Anomaly Evaluation
```

### 3.1 Ringkasan Minimum Testing Tasks per Fase SDLC
1. **Management Process**: Memproduksi dan memperbarui *Master Test Plan (MTP)*, memfasilitasi *management/technical reviews*, mengelola antarmuka proses, dan mengidentifikasi *process improvement*.
2. **Acquisition Process**: Penilaian awal kesiapan tes, penyusunan kriteria pengujian untuk vendor, dan evaluasi testabilitas *system requirements*.
3. **Supply Process**: Penyempurnaan ruang lingkup pengujian, penetapan skema *integrity level*, dan pemilihan metrik kualitas.
4. **Development Process**:
   * **Concept**: Peninjauan dokumen konsep dan pembuatan matriks keterlacakan awal (*Preliminary Traceability Matrix*).
   * **Requirements**: Analisis testabilitas persyaratkan (SRS & IRS), pembuatan *Acceptance Test Plan* dan *System Test Plan*, serta identifikasi risiko & keamanan.
   * **Design**: Pembuatan *Acceptance Test Design*, *System Test Design*, *Component Integration Test Plan/Design*, dan *Component Test Plan/Design*.
   * **Implementation**: Pembuatan seluruh *Test Cases* dan *Test Procedures*, eksekusi *Component (Unit) Test*, analisis hasil, serta *Test Readiness Review* (TRR).
   * **Test**: Eksekusi *Component Integration Testing*, *System Testing*, dan *Acceptance Testing*; pembuatan *Test Logs*, *Anomaly Reports*, *Interim Reports*, dan *Level Test Reports*.
   * **Installation/Checkout**: Dukungan *Functional & Physical Configuration Audits* (FCA/PCA), eksekusi uji instalasi di lingkungan target, dan penerbitan *Master Test Report (MTR)*.
5. **Operation Process**: Evaluasi prosedur operasional, eksekusi pengujian operasional (*Operational Test*), dan pelaporan uji operasional.
6. **Maintenance Process**: Evaluasi anomali operasional, pengujian regresi (*regression testing*), serta pembaruan (*iteration*) seluruh dokumen pengujian terkait.

---

## 4. INVENTARIS & ANATOMI 10 DOKUMEN PENGUJIANKAN BAKU (IEEE STD 829)

IEEE Std 829-2008 menetapkan **10 tipe dokumen pengujian baku** yang dikelompokkan ke dalam tiga kategori utama:

### Kategori A: Dokumen Perencanaan (Planning Documents)
1. **Master Test Plan (MTP)** [Clause 8]:
   * *Tujuan*: Mengatur keseluruhan strategi, pengelolaan, dan koordinasi pengujian lintas tingkatan atau lintas proyek.
   * *Struktur*:
     * 1. Introduction (Scope, External/Internal References, System Overview, Test Overview, Master Schedule, Integrity Level Schema, Resources Summary, Responsibilities, Tools/Techniques/Metrics).
     * 2. Details of MTP (Test Processes per SDLC phase, Test Documentation Requirements, Test Administration - Anomaly Resolution, Task Iteration, Deviations, Controls, Standards).
     * 3. General (Glossary, Change Procedures & History).
2. **Level Test Plan (LTP)** [Clause 9]:
   * *Tujuan*: Mengatur ruang lingkup, pendekatan, sumber daya, dan jadwal untuk level pengujian tertentu (*Component, Component Integration, System, atau Acceptance*).
   * *Struktur*:
     * 1. Introduction (Scope, Level in Sequence, Test Classes & Overall Conditions).
     * 2. Details (Test Items & Identifiers, Test Traceability Matrix, Features to be Tested / Not to be Tested, Approach, Pass/Fail Criteria, Suspension & Resumption Criteria, Deliverables).
     * 3. Test Management (Planned Activities, Environment/Infrastructure, Responsibilities, Interfaces, Resources, Training, Schedules & Costs, Risks & Contingencies).
     * 4. General (QA Procedures, Metrics, Test Coverage, Glossary, Change History).

### Kategori B: Dokumen Spesifikasi Desain & Kasus Uji (Specification Documents)
3. **Level Test Design (LTD)** [Clause 10]:
   * *Tujuan*: Memperhalus rincian pendekatan pengujian (*approach refinements*) untuk kelompok fitur tertentu dan mendefinisikan arsitektur *test scenarios*.
   * *Struktur*: 1. Introduction, 2. Details (Features to be Tested, Approach Refinements, Test Identification, Feature Pass/Fail Criteria, Deliverables), 3. General.
4. **Level Test Case (LTC)** [Clause 11]:
   * *Tujuan*: Menentukan masukan (*inputs*), kondisi eksekusi, dan hasil yang diharapkan (*expected outcomes/results*) secara terperinci untuk setiap kasus uji.
   * *Struktur*: 1. Introduction (Context, Notation), 2. Details per Test Case (Test Case ID, Objective, Inputs, Outcomes/Expected Behavior, Environmental Needs, Special Procedural Requirements, Intercase Dependencies), 3. Global.
5. **Level Test Procedure (LTPr)** [Clause 12]:
   * *Tujuan*: Menentukan langkah-langkah urut (*step-by-step instructions*) untuk menjalankan sekumpulan kasus uji atau skenario.
   * *Struktur*: 1. Introduction (Relationship to Other Procedures), 2. Details (Inputs/Outputs, Ordered Steps: Log, Setup, Start, Proceed, Measurement, Shutdown, Restart, Stop, Wrap-up, Contingencies), 3. General.

### Kategori C: Dokumen Eksekusi & Pelaporan Hasil (Execution & Reporting Documents)
6. **Level Test Log (LTL)** [Clause 13]:
   * *Tujuan*: Menyediakan catatan kronologis pelaksanaan pengujian secara *real-time* (manual atau otomatis).
   * *Struktur*: 1. Introduction, 2. Details (General Description - Start/Stop time, Tester, Environmental changes; Activity & Event Entries - Execution description, Procedure results, Anomalous events, AR Identifiers), 3. General.
7. **Anomaly Report (AR)** [Clause 14]:
   * *Tujuan*: Mendokumentasikan setiap peristiwa/penyimpangan (*defect/bug/error*) yang terjadi selama pengujian yang memerlukan investigasi dan perbaikan.
   * *Struktur*: 1. Introduction, 2. Details (Summary, Date Discovered, Context, Description of Anomaly, Impact, Urgency/Severity Assessment, Corrective Action Description, Status, Conclusions & Recommendations), 3. General.
8. **Level Interim Test Status Report (LITSR)** [Clause 15]:
   * *Tujuan*: Menyajikan ringkasan berkala mengenai kemajuan pengujian, status anomali, dan perubahan rencana pada level pengujian tertentu.
   * *Struktur*: 1. Introduction, 2. Details (Test Status Summary, Changes from Plans, Test Status Metrics), 3. General.
9. **Level Test Report (LTR)** [Clause 16]:
   * *Tujuan*: Merangkum hasil akhir dari seluruh aktivitas pengujian pada level tertentu (*misal: System Test Report*), memberikan evaluasi terhadap *pass/fail criteria*, dan memberikan rekomendasi rilis.
   * *Struktur*: 1. Introduction (References to MTP/LTP/LTD/LTC/LTPr/LTL/AR), 2. Details (Overview of Test Results, Detailed Test Results & Variances, Rationale for Decisions, Conclusions & Recommendations), 3. General.
10. **Master Test Report (MTR)** [Clause 17]:
    * *Tujuan*: Merangkum seluruh hasil pengujian secara agregat dari semua level pengujian (konsolidasi LTR) dan memberikan penilaian risiko rilis produk secara menyeluruh bagi manajemen/pemilik sistem.
    * *Struktur*: 1. Introduction, 2. Details (Overview of Aggregate Test Results, Summary of Testing Activities & Tasks, Summary of Anomalies, Assessment of Release Quality, Rationale for Decisions, Conclusions & Recommendations / Lessons Learned), 3. General.

---

## 5. PROSES PENYESUAIAN DOKUMENTASI (TAILORING PROCESS)

Standar IEEE 829-2008 mengizinkan kustomisasi fleksibel sesuai karakteristik proyek tanpa kehilangan kepatuhan (*conformance*):

### 5.1 Strategi Tailoring (Clause 6)
1. **Penggunaan Referensi Eksternal**: Jika informasi sudah ada dalam dokumen manajemen lain (seperti *Project Management Plan* atau *SQAP*), cukup cantumkan referensi silang.
2. **Integrasi dengan Tools Otomatis**: Informasi yang dikelola sepenuhnya oleh *Test Management Tools* (misal: Jira, TestRail, Zephyr) tidak perlu ditulis ulang secara manual, melainkan dirujuk lokasi/tautannya.
3. **Penerapan Metodologi Agile / Exploratory**: Mengizinkan perampingan dokumen teknis (fokus pada MTP/LTP sederhana dan *Anomaly Reports*), selama memenuhi tuntutan *Integrity Level*.
4. **Penggabungan Dokumen (Combining Documents)**:
   * Penggabungan *Test Design (LTD)*, *Test Cases (LTC)*, dan *Test Procedures (LTPr)* menjadi satu dokumen terpadu ("*Test Suite / Test Specification*").
   * Penggabungan *Level Test Plan* langsung ke dalam *Master Test Plan*.

### 5.2 Faktor Pertimbangan Tailoring

| Faktor yang Mendorong Dokumen Terpisah / Formal | Faktor yang Mendorong Penggabungan / Perampingan |
| :--- | :--- |
| • *Integrity Level* Tinggi (Level 3 & 4) | • *Integrity Level* Rendah (Level 1 & 2) |
| • Sistem berukuran besar, kompleks, dan terdistribusi | • Sistem kecil dan sederhana |
| • Industri yang diatur ketat (*Regulated: Medical, Aerospace, Defense*) | • Siklus hidup pengembangan pendek (*Fast Turnaround/Agile*) |
| • Tim pengembang dan tim pemelihara berbeda organisasi | • Kontinuitas personel tinggi (tim yang sama) |
| • Pengkayaan tim secara geografis (*Outsourcing / Offsite*) | • Komunikasi langsung dan kolokasi tim |

---

## 6. OPTIONAL TESTING TASKS & TEST METRICS

### 6.1 Tugas Pengujian Opsional (Annex D)
Selain tugas minimum wajib, proyek dapat menambahkan tugas opsional sesuai kebutuhan khusus:
* **Branch Coverage Testing**: Memastikan setiap cabang keputusan logika program telah dieksekusi.
* **Database Analysis**: Evaluasi batasan fisik, penggunaan indeks vs penyimpanan, serta struktur data.
* **Peer Reviews / Inspections**: Tinjauan formal rekan sejajar atas *requirements*, *design*, *code*, *test plan*, dan *test cases*.
* **Performance & Volume Testing**: Pengujian perilaku sistem di bawah beban tinggi dan pemrosesan volume data massal.
* **Disaster Recovery Assessment**: Verifikasi efektivitas prosedur pemulihan bencana dan tempat penyimpanan cadangan (*off-site backup*).
* **Sizing & Timing Analysis**: Evaluasi penggunaan CPU, RAM, *bandwidth* jaringan, dan I/O disk.

### 6.2 Metrik Pengujian Manajemen (Annex E)
Metrik pengujian digunakan oleh MTP dan MTR untuk mengukur progres, kualitas, dan efisiensi:
* **Progress Metrics**: Jumlah kasus uji yang direncanakan vs dieksekusi vs lulus/gagal.
* **Defect Metrics**: *Defect density*, distribusi anomali berdasarkan keparahan (*severity*), waktu rata-rata resolusi anomali (*Mean Time to Resolve*), dan *re-test pass rate*.
* **Coverage Metrics**: Persentase *requirements* teruji (*Requirements Coverage*) dan persentase kode teruji (*Code Coverage*).

---

## 7. INDEPENDENSI TIM PENGUJI (INDEPENDENCE LEVELS)

Berdasarkan Annex F, tingkat independensi tim penguji diklasifikasikan ke dalam 3 parameter utama (**Technical, Management, Financial**):

| Skema Organisasi | Technical Independence | Management Independence | Financial Independence |
| :--- | :---: | :---: | :---: |
| **Classical (Full IV&V)** | **Rigorous** (Sangat Independen) | **Rigorous** | **Rigorous** |
| **Modified** | **Rigorous** | Conditional | **Rigorous** |
| **Integrated** | Conditional | **Rigorous** | **Rigorous** |
| **Internal Test Group** | Conditional | Conditional | Conditional |
| **Embedded (Developer Test)** | Minimal | Minimal | Minimal |

---

## 8. MATRIKS KEPATUHAN & HUBUNGAN DENGAN ISO/IEC 12207 (Annex H)

Penyusunan dokumen pengujian berstandar IEEE Std 829-2008 secara otomatis mendukung pemenuhan data siklus hidup (*Life Cycle Data*) berdasarkan **IEEE/EIA Std 12207.1-1997**:
* **Test Plan Compliance** (IEEE 829 MTP/LTP memenuhi IEEE 12207.1 Subclause 6.27).
* **Test Procedure Compliance** (IEEE 829 LTD/LTC/LTPr memenuhi IEEE 12207.1 Subclause 6.28).
* **Test Report Compliance** (IEEE 829 LTL/AR/LITSR/LTR/MTR memenuhi IEEE 12207.1 Subclause 6.29).

---
*Dokumen Knowledge Base ini diterbitkan sebagai panduan dasar rekayasa pengujian sistem dan perangkat lunak.*
