# TEMPLAT DOKUMEN SOFTWARE QUALITY ASSURANCE PLAN (SQAP)
**Berdasarkan Standar IEEE Std 730-1998 & Harmonisasi IEEE/EIA 12207.1-1997**

---

> **Petunjuk Penggunaan Templat:**
> 1. Teks dalam kurung siku bercetak miring seperti *[Nama Proyek]* atau *[Jelaskan di sini...]* merupakan instruksi/placeholder yang harus diisi atau disesuaikan dengan kebutuhan proyek.
> 2. Bagian yang ditandai dengan **(Wajib - IEEE 730)** merupakan komponen standar minimum yang harus ada dalam dokumen SQAP untuk perangkat lunak kritis (*safety-critical* atau *high-risk software*).
> 3. Jika proyek bersifat non-kritis, lakukan *tailoring* / penyesuaian (*subsetting*) sesuai klausul relevansi dan berikan penjelasan jastifikasi pada Bagian 1.3.

---

## DOKUMEN SOFTWARE QUALITY ASSURANCE PLAN (SQAP)

**NAMA PROYEK:** *[Nama Proyek / Sistem]*  
**KODE PROYEK:** *[Kode / ID Proyek]*  
**VERSI DOKUMEN:** *[1.0 / Draft / Final]*  
**TANGGAL:** *[YYYY-MM-DD]*  
**STATUS DOKUMEN:** *[Draft / In Review / Approved]* *(Persyaratan IEEE/EIA 12207.1)*  

---

### LEMBAR PERSETUJUAN (APPROVAL SHEET)

| Peran / Jabatan | Nama Lengkap | Tanda Tangan | Tanggal |
| :--- | :--- | :--- | :--- |
| **SQA Lead / Manager** | *[Nama]* | | *[YYYY-MM-DD]* |
| **Project Manager** | *[Nama]* | | *[YYYY-MM-DD]* |
| **Lead Software Engineer** | *[Nama]* | | *[YYYY-MM-DD]* |
| **Representative Client / User** | *[Nama]* | | *[YYYY-MM-DD]* |

---

### RIWAYAT REVISI (REVISION HISTORY)

| Versi | Tanggal | Penulis | Ringkasan Perubahan |
| :---: | :---: | :--- | :--- |
| 0.1 | *[YYYY-MM-DD]* | *[Nama]* | Pembuatan *draft* awal SQAP. |
| 1.0 | *[YYYY-MM-DD]* | *[Nama]* | Persetujuan dokumen SQAP versi rilis pertama. |

---

## DAFTAR ISI

1. [Purpose (Tujuan)](#1-purpose-tujuan)
2. [Reference Documents (Dokumen Acuan)](#2-reference-documents-dokumen-acuan)
3. [Management (Manajemen SQA)](#3-management-manajemen-sqa)
4. [Documentation (Dokumentasi Perangkat Lunak)](#4-documentation-dokumentasi-perangkat-lunak)
5. [Standards, Practices, Conventions, and Metrics (Standar, Praktik, Konvensi, dan Metrik)](#5-standards-practices-conventions-and-metrics)
6. [Reviews and Audits (Tinjauan dan Audit)](#6-reviews-and-audits-tinjauan-dan-audit)
7. [Test (Pengujian)](#7-test-pengujian)
8. [Problem Reporting and Corrective Action (Pelaporan Masalah dan Tindakan Korektif)](#8-problem-reporting-and-corrective-action)
9. [Tools, Techniques, and Methodologies (Alat, Teknik, dan Metodologi)](#9-tools-techniques-and-methodologies)
10. [Code Control (Kontrol Kode Sumber)](#10-code-control-kontrol-kode-sumber)
11. [Media Control (Kontrol Media Penyimpanan)](#11-media-control-kontrol-media-penyimpanan)
12. [Supplier Control (Kontrol Pemasok / Vendor)](#12-supplier-control-kontrol-pemasok--vendor)
13. [Records Collection, Maintenance, and Retention (Pengumpulan, Pemeliharaan, dan Retensi Rekaman)](#13-records-collection-maintenance-and-retention)
14. [Training (Pelatihan)](#14-training-pelatihan)
15. [Risk Management (Manajemen Risiko SQA)](#15-risk-management-manajemen-risiko-sqa)
16. [Annex A: Suplemen Kepatuhan IEEE/EIA 12207.1](#16-annex-a-suplemen-kepatuhan-ieeeeia-122071)

---

### 1. Purpose (Tujuan)

#### 1.1 Ruang Lingkup Produk *(Product Scope)*
*[Tentukan secara spesifik nama produk perangkat lunak, modul, atau sistem yang dicakup oleh rencana jaminan kualitas ini. Jelaskan batasan aplikasi dan fungsi utamanya.]*

#### 1.2 Cakupan Siklus Hidup *(Life Cycle Coverage)*
*[Jelaskan fase-fase siklus hidup pengembangan perangkat lunak (SDLC) yang dinaungi oleh SQAP ini, misalnya: Inisiasi, Analisis Kebutuhan, Desain, Implementasi, Pengujian, Implementasi Operasional, dan Pemeliharaan.]*

#### 1.3 Klasifikasi Kritis & Tailoring *(Criticality & Subsetting)*
* **Tingkat Kritis:** *[Tentukan tingkat kritis perangkat lunak: Kritis (Safety-Critical / High Financial Risk) atau Non-Kritis].*
* **Jastifikasi Tailoring:** *[Jika perangkat lunak bersifat non-kritis, sebutkan bagian dari IEEE 730 yang disesuaikan/dieliminasi beserta alasannya secara eksplisit.]*

---

### 2. Reference Documents (Dokumen Acuan)

Daftar dokumen standar, regulasi, dan spesifikasi proyek yang menjadi acuan penyusunan SQAP ini meliputi:

1. **IEEE Std 730-1998**, *IEEE Standard for Software Quality Assurance Plans*.
2. **IEEE Std 830-1998**, *IEEE Recommended Practice for Software Requirements Specifications (SRS)*.
3. **IEEE Std 1012-1998**, *IEEE Standard for Software Verification and Validation*.
4. **IEEE Std 828-1998**, *IEEE Standard for Software Configuration Management Plans (SCMP)*.
5. **IEEE Std 1061-1998**, *IEEE Standard for a Software Quality Metrics Methodology*.
6. **IEEE/EIA 12207.1-1997**, *IEEE/EIA Guide for Information Technology - Software Life Cycle Processes - Life Cycle Data*.
7. *[Sebutkan Dokumen Kontrak Proyek / Regulasi Industri Terkait, contoh: Standar Industri Keuangan/Kesehatan].*

---

### 3. Management (Manajemen SQA)

#### 3.1 Struktur Organisasi & Independensi SQA *(Organization & Independence)*
*[Gambarkan struktur organisasi proyek yang memperlihatkan posisi tim SQA. Tekankan independensi tim SQA dari tim pengembang (Developer/Project Manager) agar tidak terjadi konflik kepentingan dalam penilaian kualitas.]*

```
                  +-------------------------+
                  |  Executive Management   |
                  +------------+------------+
                               |
         +---------------------+---------------------+
         |                                           |
+--------v---------------+                 +---------v--------------+
| Project Manager (PM)   |                 |  SQA Lead / Manager    |
| (Delivery & Schedule)  |                 |  (Independent Oversight|
+--------+---------------+                 +---------+--------------+
         |                                           |
+--------v---------------+                 +---------v--------------+
| Development & Test Team|                 | SQA Auditors / Engineers
+------------------------+                 +------------------------+
```

#### 3.2 Peran dan Tinjauan Tugas SQA *(Tasks & Responsibilities)*

| Peran / Perwakilan | Tanggung Jawab Utama SQA | Batas Wewenang |
| :--- | :--- | :--- |
| **SQA Lead** | Menyusun & mengelola SQAP, memimpin audit in-process, melaporkan status ke pimpinan eksekutif. | Berhak menghentikan *build/release* jika ditemukan deviasi kritis (*non-conformance*). |
| **SQA Auditor / Engineer** | Melakukan verifikasi *code review*, pengujian kepatuhan dokumen, dan audit repositori SCMA. | Melakukan verifikasi dan validasi tanpa mengubah kode sumber secara langsung. |
| **Project Manager** | Memastikan ketersediaan sumber daya untuk aktivitas SQA dan menindaklanjuti temuan korektif. | Menyetujui rencana tindakan perbaikan *schedule/budget*. |

---

### 4. Documentation (Dokumentasi Perangkat Lunak)

Tim SQA bertanggung jawab memastikan ketersediaan, kelengkapan, serta kepatuhan terhadap standar untuk 6 dokumen dasar wajib berikut:

#### 4.1 Dokumen Dasar Wajib *(Mandatory Minimum Documentation)*

| Dokumen | Standar Format Acuan | Penanggung Jawab | Kriteria Evaluasi SQA |
| :--- | :--- | :--- | :--- |
| **Software Requirements Specification (SRS)** | IEEE Std 830-1998 | Systems Analyst / Product Owner | Kelengkapan, konsistensi, *verifiability*, dan keterlacakan (*traceability*). |
| **Software Design Description (SDD)** | IEEE Std 1016-1998 | System Architect / Lead Engineer | Kesesuaian dengan SRS, kecukupan arsitektur, dan rincian antarmuka. |
| **Software Verification & Validation Plan (SVVP)** | IEEE Std 1012-1998 | V&V / QA Test Lead | Cakupan rencana pengujian (*test coverage*) terhadap seluruh kebutuhan SRS. |
| **Software Verification & Validation Report (SVVR)** | IEEE Std 1012-1998 | V&V / QA Test Lead | Hasil eksekusi tes, rasio kelulusan tes (*pass/fail rate*), dan catatan cacat. |
| **User Documentation (UD)** | IEEE Std 1063-2001 | Technical Writer | Kejelasan instruksi instalasi, panduan operasional, dan penanganan kesalahan pengguna. |
| **Software Configuration Management Plan (SCMP)** | IEEE Std 828-1998 | Configuration Manager | Prosedur *baseline*, *branching*, *change control*, dan *release management*. |

#### 4.2 Dokumen Tambahan Proyek *(Other Documentation)*
*[Sebutkan dokumen pendukung lain jika ada, seperti: Architecture Handbook, Security Assurance Plan, atau Integration Plan.]*

---

### 5. Standards, Practices, Conventions, and Metrics

#### 5.1 Standar, Praktik, dan Konvensi Terpakai
* **Standar Pengkodean *(Coding Standards)*:** *[Sebutkan acuan standar koding, misal: PEP8 untuk Python, Google Java Style Guide, MISRA-C untuk embedded].*
* **Konvensi Desain & Merekam Log:** *[Jelaskan aturan penamaan variabel, penanganan exception, dan standar penulisan log aplikasi].*
* **Standar Dokumentasi Kode:** *[Aturan penulisan inline comments / Javadoc / Doxygen].*

#### 5.2 Metrik Kualitas Perangkat Lunak Wajib *(Mandatory SQA Metrics)*
Tim SQA wajib mengumpulkan dan mengevaluasi 5 metrik kualitas sesuai IEEE 730:

| Metrik Kualitas SQA | Formula / Metode Evaluasi | Ambang Batas Diterima *(Threshold)* |
| :--- | :--- | :--- |
| **1. Branch Metric** | $\frac{\text{Jumlah Cabang Logika Teruji}}{\text{Total Cabang Logika (Statement/Branch)}}$ | $\ge 85\%$ pada *Unit Testing* |
| **2. Decision Point Metric** | $\frac{\text{Jumlah Titik Keputusan Terverifikasi}}{\text{Total Titik Keputusan Eksekusi}}$ | $100\%$ pada *Critical Path Logics* |
| **3. Domain Metric** | $\frac{\text{Jumlah Kombinasi Nilai Batas Teruji}}{\text{Total Domain Batas Input (Boundary Values)}}$ | $100\%$ eksekusi *Boundary Value Analysis* |
| **4. Error Message Metric** | $\frac{\text{Pesan Kesalahan Terverifikasi Sesuai Spesifikasi}}{\text{Total Pesan Kesalahan Sistem}}$ | $100\%$ pesan kesalahan informatif & aman |
| **5. Requirements Demonstration Metric** | $\frac{\text{Kebutuhan Terbukti Lolos Pengujian}}{\text{Total Kebutuhan Terdaftar di SRS}}$ | $100\%$ *functional requirements* terverifikasi |

---

### 6. Reviews and Audits (Tinjauan dan Audit)

Tim SQA wajib menjadwalkan, memfasilitasi, dan memverifikasi tindak lanjut dari 10 aktivitas *review* dan audit berikut:

#### 6.1 Jadwal & Matriks Pelaksanaan Tinjauan & Audit

| Aktivitas Review / Audit | Fase SDLC | Tujuan / Output Utama | Peserta Wajib |
| :--- | :--- | :--- | :--- |
| **1. Software Requirements Review (SRR)** | Analysis | Memastikan SRS lengkap, konsisten, dan siap diacu. | PM, Analyst, Architect, SQA, Client |
| **2. Preliminary Design Review (PDR)** | High-Level Design | Mengevaluasi arsitektur sistem dan alokasi fungsi. | Architect, Lead Dev, SQA |
| **3. Critical Design Review (CDR)** | Detailed Design | Memeriksa rincian desain komponen sebelum *coding*. | Lead Dev, Module Dev, SQA |
| **4. Software Verification & Validation Plan Review (SVVPR)** | Planning/Design | Memeriksa kecukupan cakupan rencana tes pada SVVP. | V&V Lead, SQA |
| **5. Functional Audit** | Before Delivery | Memastikan seluruh fungsi di SRS terbukti berjalan. | SQA, V&V, Client Representative |
| **6. Physical Audit** | Before Delivery | Memeriksa kesesuaian kode, *build*, dokumen, dan media. | SQA, Configuration Manager |
| **7. In-Process Audits** | Implementation | Audit kepatuhan standar koding, proses CI/CD & SCMA. | SQA Auditor, Developer |
| **8. Managerial Reviews** | Periodik | Evaluasi kinerja proses SQA dan kecukupan eksekusi SQAP. | Executive, PM, SQA Lead |
| **9. Software Configuration Management Plan Review (SCMPR)**| Planning | Memeriksa efektivitas tata kelola konfigurasi. | SCM Lead, SQA |
| **10. Post-Mortem Review & UDR** | Closure | Evaluasi pelajaran terpetik (*lessons learned*) & User Documentation. | Seluruh Tim Proyek |

---

### 7. Test (Pengujian)

*[Sebutkan pengujian jaminan kualitas tambahan yang dipantau oleh SQA di luar rencana pengujian rutin SVVP, seperti: Security Vulnerability Scan, Load/Stress Testing, Reliability Acceptance Test, dan Interoperability Testing.]*

* **Aktivitas Pengawasan SQA pada Pengujian:**
  1. Memverifikasi ketersediaan dan validitas data uji (*test data*).
  2. Mengaudit independensi lingkungan pengujian (*test environment isolation*).
  3. Memastikan tingkat keterlacakan (*traceability*) antara kasus uji (*test cases*) dengan butir kebutuhan SRS.

---

### 8. Problem Reporting and Corrective Action

#### 8.1 Alur Kerja Penanganan Masalah *(Problem Reporting Workflow)*
Seluruh cacat (*bug*), deviasi proses, dan temuan audit wajib dicatat dalam sistem manajemen isu *(issue tracking system)* dengan alur sebagai berikut:

```
[Ditemukan Masalah/Bug] ---> [Pencatatan Isu / Ticket Created]
                                        |
                                        v
                            [Analisis Dampak & Severitas]
                                        |
                                        v
                           [Alokasi Tindakan Korektif]
                                        |
                                        v
                          [Perbaikan Kode/Dokumen]
                                        |
                                        v
                       [Verifikasi Ulang oleh SQA/V&V]
                                        |
                            +-----------+-----------+
                            |                       |
                     (Lolos / Closed)       (Gagal / Reopened)
```

#### 8.2 Tingkat Severitas & SLA Tindakan Korektif

| Tingkat Severitas | Definisi Masalah | SLA Respons Awal | SLA Resolusi Perbaikan |
| :---: | :--- | :---: | :---: |
| **Critical / Blocker** | Sistem *crash*, data hilang, atau celah keamanan fatal tanpa *workaround*. | $< 2$ Jam | $< 24$ Jam |
| **Major** | Fungsi utama gagal, namun tersedia solusi sementara (*workaround*). | $< 8$ Jam | $< 3$ Hari Kerja |
| **Minor** | Kesalahan minor pada fungsi sekunder atau cacat antarmuka (UI). | $< 24$ Jam | Sesuai *Sprint Backlog* |

---

### 9. Tools, Techniques, and Methodologies

Daftar alat, teknik, dan metodologi otomatisasi yang digunakan untuk mendukung aktivitas SQA:

| Kategori SQA | Nama Alat / Software | Kegunaan Utama |
| :--- | :--- | :--- |
| **Static Code Analysis** | *[SonarQube / ESLint / Bandit]* | Memeriksa standar koding, *code smell*, dan celah keamanan secara otomatis. |
| **Test Automation** | *[JUnit / Selenium / Robot Framework]* | Menjalankan *regression testing* dan mengukur *code coverage*. |
| **Configuration Management** | *[Git / GitLab / GitHub]* | Kontrol versi, *branching policy*, dan *merge request enforcement*. |
| **Issue & Defect Tracking** | *[Jira / Redmine]* | Pencatatan isu, pemantauan status perbaikan, dan laporan metrik cacat. |
| **Continuous Integration (CI)** | *[Jenkins / GitLab CI]* | Otomatisasi *build*, pengujian otomatis, dan verifikasi kualitas harian. |

---

### 10. Code Control (Kontrol Kode Sumber)

Untuk menjamin integritas kode sumber, ditetapkan aturan kontrol kode sebagai berikut:

1. **Akses Repositori:** Hanya pengembang terotorisasi yang memiliki hak akses *commit*. Akses *push* langsung ke *branch utama (main/master)* dilarang (*protected branch*).
2. **Aturan Merge Request (MR):**
   * Setiap MR minimal harus ditinjau dan disetujui (*approved*) oleh 1 *Lead Developer* dan terverifikasi analisis statis SonarQube tanpa *Quality Gate failure*.
   * Seluruh tes unit harian wajib lulus 100% pada pipa CI sebelum *merge*.
3. **Pemberian Tag Rilis:** Penandaan versi rilis kode (*tagging*) mengikuti pedoman *Semantic Versioning (MAJOR.MINOR.PATCH)*.

---

### 11. Media Control (Kontrol Media Penyimpanan)

1. **Perlindungan Fisik & Digital:** Seluruh media penyimpanan fisik/cloud yang berisi kode sumber, skrip instalasi, dan dokumentasi wajib dilindungi dari kerusakan fisik, korupsi data, dan akses tak berwenang.
2. **Strategi Cadangan (Backup):**
   * *Backup* harian secara otomatis untuk repositori kode dan basis data pengujian.
   * *Off-site / Cloud Redundant Backup* secara mingguan dengan enkripsi AES-256.
3. **Prosedur Pemulihan (Disaster Recovery):** Tim SQA menguji prosedur *restore* media minimal 1 kali setiap 6 bulan untuk memastikan kesiapan *recovery*.

---

### 12. Supplier Control (Kontrol Pemasok / Vendor)

*[Jika proyek menggunakan komponen perangkat lunak dari pihak ketiga (pemasok/vendor/COTS/open-source):]*

1. **Persyaratan SQA Vendor:** Vendor wajib menyerahkan dokumen rencana kualitas atau menyatakan kepatuhan terhadap standar SQAP proyek ini.
2. **Audit & Penerimaan Kode COTS:** Komponen dari vendor harus melalui analisis celah keamanan (*vulnerability scanning*) dan pengujian penerimaan (*acceptance testing*) sebelum diintegrasikan.
3. **Verifikasi Lisensi:** Tim SQA memverifikasi bahwa seluruh perpustakaan (*library*) pihak ketiga bebas dari konflik lisensi yang merugikan.

---

### 13. Records Collection, Maintenance, and Retention

#### 13.1 Jenis Rekaman SQA yang Disimpan
1. Laporan Audit dan Tinjauan (SRR, PDR, CDR, Audit Fisik/Fungsional).
2. Laporan Eksekusi Pengujian (SVVR) dan Hasil Metrik Kualitas.
3. Log Isu Cacat dan Bukti Tindakan Korektif.
4. Risalah Rapat Rilis dan Persetujuan *Sign-off*.

#### 13.2 Lokasi & Masa Retensi Rekaman
* **Lokasi Penyimpanan:** Repositori Manajemen Dokumen SQA terenkripsi pada *[Sebutkan URL/Path Repositori Organisasi]*.
* **Masa Retensi Minimum:** Seluruh rekaman SQA disimpan selama **minimum 5 (lima) tahun** setelah tanggal penutupan operasional proyek (*project sign-off*).

---

### 14. Training (Pelatihan)

Rencana pelatihan untuk memastikan seluruh anggota tim memiliki kompetensi yang memadai dalam mendukung jaminan kualitas:

| Topik Pelatihan | Sasaran Peserta | Penanggung Jawab | Jadwal Pelaksanaan |
| :--- | :--- | :--- | :--- |
| Standar Koding & Penggunaan Static Analyzer | Tim Pengembang | Lead Software Engineer | Sebelum fase *Coding* dimulai. |
| Prosedur SQA, Audit, & Pelaporan Cacat | Seluruh Anggota Tim Proyek | SQA Lead | Minggu pertama fase Inisiasi Proyek. |
| Otomatisasi Pengujian & Pelaporan Metrik | Tim V&V / Tester | QA Automation Lead | Sebelum fase Pengujian dimulai. |

---

### 15. Risk Management (Manajemen Risiko SQA)

Identifikasi risiko yang berpotensi menggagalkan pencapaian kualitas perangkat lunak beserta strategi mitigasinya:

| ID Risiko | Deskripsi Risiko Kualitas | Tingkat Dampak | Strategi Mitigasi SQA | Rencana Kontingensi |
| :---: | :--- | :---: | :--- | :--- |
| **R-01** | Jadwal proyek tertekan sehingga fase pengujian dipangkas. | Tinggi | Menerapkan *Continuous Integration* & *Automated Regression Testing* sejak awal. | Memprioritaskan pengujian pada *critical core features* saja. |
| **R-02** | Tim pengembang mengabaikan standar koding dan *code review*. | Sedang | Mengaktifkan blokir otomatis (*Quality Gate*) pada repositori Git. | Mengadakan sesi *refactoring* wajib sebelum rilis. |
| **R-03** | Perubahan kebutuhan (scope creep) tidak tercatat di SRS. | Tinggi | Mengaudit kepatuhan *Change Control Board (CCB)* secara ketat harian. | Menolak *commit* fitur baru tanpa persetujuan revisi SRS. |

---

### 16. Annex A: Suplemen Kepatuhan IEEE/EIA 12207.1

*(Persyaratan Tambahan untuk Kepatuhan Penuh Terhadap Standar Data Siklus Hidup)*

1. **Estimasi Sumber Daya & Biaya SQA *(SQA Resource & Cost Estimation)*:**
   * **Alokasi SDM SQA:** *[Contoh: 2 Person-Months untuk SQA Auditor, 1 Person-Month untuk SQA Lead].*
   * **Estimasi Anggaran SQA:** *[Sebutkan porsi anggaran SQA, misal 8-12% dari total biaya pengembangan].*
2. **Penyelarasan Jadwal Utama *(Master Schedule Alignment)*:**
   * Milestones SQA secara ketat dikaitkan dengan *Gate Reviews* utama pada *Master Project Schedule* proyek.
3. **Prosedur Tinjauan Kontrak *(Contract Review Procedures)*:**
   * Tim SQA melakukan pengujian resmi terhadap klausa kualitas dalam kontrak proyek sebelum penandatanganan kesepakatan dengan pelanggan/pemasok.

---
