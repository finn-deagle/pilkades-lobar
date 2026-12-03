# Templat Praktis: Dokumentasi Pemeliharaan Perangkat Lunak (Software Maintenance Documentation)
**Standar Acuan: IEEE Std 1219-1998 & IEEE/EIA 12207.1-1997**

> **Panduan Penggunaan**: Templat ini memuat kerangka lengkap **Software Maintenance Plan (SMP)** sesuai Annex C IEEE 1219-1998 serta **5 Formulir Operasional Pemeliharaan**. Isi teks dalam kurung siku `[ ... ]` merupakan petunjuk pengisian yang dapat disesuaikan dengan kebutuhan proyek Anda.

---

# BAGIAN 1: RENCANA PEMELIHARAAN PERANGKAT LUNAK (SOFTWARE MAINTENANCE PLAN - SMP)

```
================================================================================
                    RENCANA PEMELIHARAAN PERANGKAT LUNAK
                               (SMP)
================================================================================
Nama Sistem / Produk : [Nama Sistem Perangkat Lunak]
ID Dokumen          : SMP-[NAMA-SISTEM]-001
Versi               : [1.0]
Tanggal Terbit      : [YYYY-MM-DD]
Status              : [Draft / Approved / Released]
Organisasi Penerbit : [Nama Tim/Departemen Pemeliharaan]
Otoritas Persetujuan: [Nama & Jabatan Manajer Pemeliharaan / Customer]
================================================================================
```

---

## 1. PENDAHULUAN (INTRODUCTION)

### 1.1 Tujuan (Purpose)
[Jelaskan tujuan dari Rencana Pemeliharaan Perangkat Lunak ini. Contoh: "Dokumen ini bertujuan untuk menetapkan standar, prosedur, alur kerja, dan kontrol kualitas dalam mengelola serta melaksanakan aktivitas pemeliharaan perangkat lunak pada Sistem X."]

### 1.2 Ruang Lingkup (Scope)
* **Sistem yang Dicakup**: [Daftar subsistem, modul, aplikasi web/backend yang berada di bawah tanggung jawab tim pemeliharaan].
* **Batas Pemeliharaan**: [Jelaskan kriteria pemisah antara pemeliharaan (maintenance) dan pengembangan baru (new development). Misal: perubahan dengan estimasi effort < 40 person-hours dikategorikan sebagai pemeliharaan].
* **Deviasi Standar**: [Catat jika ada penyesuaian/deviasi dari standar IEEE Std 1219-1998].

### 1.3 Pemangku Kepentingan (Stakeholders)
* **Pelanggan (Customer)**: [Nama Instansi / Unit Bisnis]
* **Pengguna Akhir (End-Users)**: [Kelompok Pengguna Operasional]
* **Tim Pemeliharaan (Maintainers)**: [Nama Tim Software Engineering / Maintenance]
* **Penjamin Kualitas (SQA)**: [Tim QA / Audit Internal]

---

## 2. DOKUMEN ACUAN (REFERENCES)

1. IEEE Std 1219-1998, *IEEE Standard for Software Maintenance*.
2. IEEE Std 730-1998, *IEEE Standard for Software Quality Assurance Plans*.
3. IEEE Std 828-1998, *IEEE Standard for Software Configuration Management Plans*.
4. IEEE Std 829-1998, *IEEE Standard for Software Test Documentation*.
5. IEEE Std 1028-1997, *IEEE Standard for Software Reviews*.
6. IEEE Std 1042-1987, *IEEE Guide to Software Configuration Management*.
7. IEEE/EIA 12207.1-1997, *IEEE/EIA Guide for Information Technology—Software life cycle processes—Life cycle data*.
8. [Dokumen SRS / SyRS Sistem Eksisting].

---

## 3. DEFINISI DAN AKRONIM (DEFINITIONS AND ACRONYMS)

### 3.1 Definisi
* **Adaptive Maintenance**: Modifikasi perangkat lunak setelah penyerahan untuk menyesuaikan dengan perubahan lingkungan operasional.
* **Corrective Maintenance**: Modifikasi reaktif untuk memproses dan mengoreksi cacat/fault yang ditemukan.
* **Emergency Maintenance**: Pemeliharaan korektif tidak terjadwal untuk memulihkan sistem yang terhenti (outage).
* **Perfective Maintenance**: Modifikasi untuk meningkatkan kinerja, efisiensi, atau maintainability.
* **Modification Request (MR)**: Formulir umum untuk mencatat laporan insiden, masalah, atau permintaan perubahan.

### 3.2 Akronim
* **CSA**: Configuration Status Accounting
* **FCA**: Functional Configuration Audit
* **MR / SCR**: Modification Request / System Change Request
* **PCA**: Physical Configuration Audit
* **SCA**: Software Change Authorization
* **SCM**: Software Configuration Management
* **SQA**: Software Quality Assurance
* **VDD**: Version Description Document

---

## 4. IKHTISAR PEMELIHARAAN PERANGKAT LUNAK (SOFTWARE MAINTENANCE OVERVIEW)

### 4.1 Struktur Organisasi & Komunikasi

```
                     +--------------------------+
                     | Steering Committee /     |
                     | Change Control Board(CCB)|
                     +------------+-------------+
                                  |
            +---------------------+---------------------+
            |                                           |
+-----------v------------+                 +------------v-----------+
| Lead Maintenance Eng.  |                 | SQA & SCM Lead         |
+-----------+------------+                 +------------+-----------+
            |                                           |
  +---------+---------+                       +---------+---------+
  |                   |                       |                   |
+-v----------+  +-----v------+          +-----v------+      +-----v------+
| Analyst &  |  | Developer /|          | Independent|      | Deployment |
| Designer   |  | Programmer |          | Test Team  |      | Specialist |
+------------+  +------------+          +------------+      +------------+
```

### 4.2 Skema Prioritas & Penjadwalan (Scheduling Priorities)

| Peringkat Prioritas | Kriteria Keparahan / Dampak | SLA Respon Awal | Target Penyelesaian Rilis |
| :--- | :--- | :--- | :--- |
| **Emergency (P1)** | System Down, korupsi data, masalah keamanan kritis. | < 30 Menit | Patch rilis < 24 Jam |
| **High (P2)** | Fungsi utama terganggu, tidak ada workaround operasional. | < 2 Jam | Rilis R-Block berikutnya (< 1 minggu) |
| **Medium (P3)** | Fungsi minor terganggu, terdapat workaround sementara. | < 8 Jam | Rilis Terjadwal (Sprint / Monthly) |
| **Low (P4)** | Permintaan kosmetik, perbaikan dokumentasi, enhancement minor. | < 24 Jam | Backlog Rilis Mendatang |

### 4.3 Ringkasan Sumber Daya & Estimasi Biaya (Resource Summary)
* **Personel**: [Jumlah Maintainer, QA Analyst, CM Specialist, Deployment Specialist].
* **Infrastruktur & Lingkungan**: Lingkungan Staging/Test, Repositori Kode, Issue Tracker.
* **Metode Estimasi**: [Gunakan Story Points, Function Points, atau SLOC terpengaruh].

### 4.4 Tools, Teknik, dan Metrik Pemeliharaan (Tools, Techniques, and Metrics)

#### Tools Pemeliharaan:
* **Issue & MR Tracking**: Sistem Tracking Manajerial
* **SCM / Version Control**: Repositori Kontrol Versi
* **Code Inspection & Beautifier**: Inspection Analyzer
* **Test Automation & Performance**: Test Driver & Monitor
* **Reverse Engineering / Diagramming**: CASE / Diagramming Tool

#### Metrik Pemeliharaan Wajib:
1. **Jumlah MR Submittals & Duplicate MRs**: Mengukur tren laporan masuk.
2. **SLOC / Function Points Changed**: Ukuran modifikasi per rilis.
3. **Error Rates Generated by Priority & Type**: Mengukur kualitas perubahan.
4. **Complexity Profile Limit Check**: Memastikan tidak ada modul yang melebihi 50 statement atau 10 logic compares.

---

## 5. PROSES PEMELIHARAAN PERANGKAT LUNAK (SOFTWARE MAINTENANCE PROCESS)

### 5.1 Fase 1: Problem/Modification Identification, Classification, and Prioritization
* **Input**: Submission Modification Request (MR) dari pengguna/pelanggan.
* **Proses**:
  1. Registrasi MR ke repositori CSA dan penetapan Nomor Unik MR (`MR-YYYYMM-XXX`).
  2. Klasifikasi tipe: *Corrective / Adaptive / Perfective / Emergency*.
  3. Evaluasi awal (Accept / Reject / Further Study).
  4. Penetapan prioritas awal dan alokasi ke *Block Change Package*.
* **Control**: Verifikasi entri repositori CSA oleh SCM.
* **Output**: Validated MR & Process Determination Record.

### 5.2 Fase 2: Analysis
* **Input**: Validated MR, Dokumentasi Sistem, Kode Sumber Eksisting.
* **Proses**:
  1. *Feasibility Analysis*: Menyusun *Feasibility Report* (dampak, alternatif, risiko, biaya/manfaat).
  2. *Detailed Analysis*: Menentukan *firm requirements*, menyusun *Preliminary Modification List*, merumuskan *Test Strategy* 3-level, serta membuat *Implementation Plan*.
* **Control**: Tinjauan Teknis (Technical Review), Analisis Risiko, verifikasi pembaruan *traceability matrix*.
* **Output**: Feasibility Report (FR), Detailed Analysis Report, Updated Requirements, Preliminary Modification List, Test Strategy, Implementation Plan.

### 5.3 Fase 3: Design
* **Input**: Output Fase Analisis, Kode Sumber Eksisting, Design Docs.
* **Proses**:
  1. Identifikasi modul terpengaruh dan pembaruan diagram alur/PDL.
  2. Pembuatan *test cases* baru dan pengujian regresi.
  3. Pembaruan daftar modifikasi dan *design baseline*.
* **Control**: Penerbitan *Software Change Authorization* (SCA), Inspeksi Desain (IEEE 1028), verifikasi keterlacakan kebutuhan-ke-desain.
* **Output**: Updated Design Baseline, Revised Modification List, Updated Test Plans, Verified Requirements.

### 5.4 Fase 4: Implementation
* **Input**: Hasil Desain, Kode Sumber Eksisting, Standar Koding.
* **Proses**:
  1. *Coding & Unit Testing*: Penulisan kode dan uji unit dalam SDF (*Software Development Folder*).
  2. *Integration*: Penggabungan kode dan pengujian integrasi/regresi.
  3. *Risk Analysis*: Penilaian risiko berkala selama koding.
  4. *Test-Readiness Review (TRR)*: Penilaian kesiapan untuk pengujian sistem.
* **Control**: Inspeksi Kode (IEEE 1028), penempatan kode baru di bawah kontrol SCM, verifikasi keterlacakan desain-ke-kode.
* **Output**: Updated Software, Test-Readiness Review Report, Updated User/Training Documentation, Risk Statement.

### 5.5 Fase 5: System Test
* **Input**: TRR Report, Sistem Terbarui, Dokumen Uji Sistem (IEEE 829).
* **Proses**: Pelaksanaan uji fungsional sistem, uji antarmuka, dan uji regresi menyeluruh pada lingkungan terintegrasi.
* **Control**: Pengujian dijalankan secara independen oleh Tim QA/SQA. Seluruh artefak di bawah SCM.
* **Output**: Tested & Fully Integrated System, System Test Report, TRR Report Uji Penerimaan.

### 5.6 Fase 6: Acceptance Test
* **Input**: TRR Report, Sistem Terintegrasi Teruji, Dokumen Uji Penerimaan.
* **Proses**: Executing Uji Penerimaan Pengguna (UAT), Uji Interoperabilitas, dan Uji Regresi Akhir.
* **Control**: Pelaksanaan *Functional Configuration Audit* (FCA), evaluasi oleh Pelanggan, pembentukan *System Baseline* baru.
* **Output**: New System Baseline, FCA Report, Acceptance Test Report.

### 5.7 Fase 7: Delivery
* **Input**: Sistem Teruji & Diterima (New Baseline).
* **Proses**: Pelaksanaan *Physical Configuration Audit* (PCA), notifikasi pengguna, backup arsip sistem, instalasi & pelatihan pengguna.
* **Control**: Penyusunan *Version Description Document* (VDD), pembaruan status CSA, SCM freeze pada rilis.
* **Output**: PCA Report, Version Description Document (VDD).

---

## 6. PERSYARATAN PELAPORAN (REPORTING REQUIREMENTS)

Laporan pemeliharaan berkala disajikan setiap [Mingguan / Bulanan] mencakup:
1. **Work Packages Completed**: Modifikasi yang telah selesai ditayangkan.
2. **Work Packages In-Work**: Modifikasi yang sedang dalam fase analisis/desain/koding/uji.
3. **Work Packages Backlog**: Laporan MR yang belum ditangani beserta tren usia MR.
4. **Risk & Mitigation Status**: Daftar risiko teknis/proyek aktif.

---

## 7. PERSYARATAN KONTROL ADMINISTRATIVE (ADMINISTRATIVE CONTROL REQUIREMENTS)

### 7.1 Resolusi & Pelaporan Anomali
Setiap anomali yang ditemukan selama pengujian harus dicatat sebagai *Test Incident Report* (IEEE 829) dan didistribusikan kepada Lead Maintainer & QA.

### 7.2 Kebijakan Deviasi (Deviation Policy)
Deviasi terhadap alur kerja SMP ini hanya diizinkan untuk kondisi *Emergency Maintenance* dan harus mendapatkan persetujuan tertulis dari *Maintenance Lead* dan *Customer Representative* dalam waktu 24 jam setelah penanganan emergency.

### 7.3 Prosedur Kontrol Kualitas Rencana (Quality Control of Plan)
Dokumen SMP ini ditinjau setiap [6 bulan] atau setiap kali terjadi perubahan arsitektur mayor sistem.

---

# BAGIAN 2: FORMULIR OPERASIONAL PEMELIHARAAN (MAINTENANCE FORMS)

---

## FORM 1: MODIFICATION REQUEST (MR) / SYSTEM CHANGE REQUEST (SCR)

```
================================================================================
                    MODIFICATION REQUEST (MR / SCR)
================================================================================
No. MR              : MR-[YYYYMM]-[XXX]
Tanggal Pengajuan   : [YYYY-MM-DD]
Pengaju (Author)    : [Nama Pengaju] / [Unit Kerja / Pelanggan]
Kontak              : [Email / Kontak Pengaju]
Nama Sistem/Modul   : [Nama Sistem & Modul Terkait]
Versi Sistem Saat ini: [v1.2.0]
--------------------------------------------------------------------------------
1. DESKRIPSI MASALAH / PERMINTAAN PERUBAHAN:
[Jelaskan secara rinci kondisi saat ini, perilaku bermasalah (bug), atau fungsi baru yang diminta].

2. LANGKAH REPRODUKSI MASALAH (Untuk Corrective):
1. [Langkah 1]
2. [Langkah 2]
3. [Hasil Bermasalah / Error Message]

3. KLASIFIKASI PEMELIHARAAN (Diisi oleh Tim Maintenance):
[ ] Corrective    [ ] Adaptive    [ ] Perfective    [ ] Emergency

4. TINGKAT PRIORITAS AWAL:
[ ] Emergency (P1)   [ ] High (P2)   [ ] Medium (P3)   [ ] Low (P4)

5. DETERMINASI PROSES:
[ ] Diterima (Accepted)    [ ] Ditolak (Rejected)    [ ] Evaluasi Lanjut
Alasan Determinasi : [Catatan singkat]
Tanggal Determinasi: [YYYY-MM-DD]
Disetujui Oleh     : [Nama Lead Maintainer]
================================================================================
```

---

## FORM 2: FEASIBILITY & DETAILED ANALYSIS REPORT

```
================================================================================
                LAPORAN ANALISIS KELAYAKAN & DETAIL (FR & DAR)
================================================================================
No. MR Terkait      : MR-[YYYYMM]-[XXX]
Analis              : [Nama Software Analyst]
Tanggal Analisis    : [YYYY-MM-DD]
--------------------------------------------------------------------------------
1. ANALISIS KELAYAKAN (FEASIBILITY ANALYSIS):
- Dampak Modifikasi : [Jelaskan dampak pada pengguna, antarmuka, dan performa]
- Alternatif Solusi : 
  * Solusi A: [Deskripsi & Prototyping]
  * Solusi B: [Deskripsi Solusi Alternatif]
- Implikasi Safety/Security: [Analisis risiko keamanan data / potensi kelemahan baru]
- Analisis Biaya/Manfaat   : [Estimasi waktu (Person-Hours) & Benefit Value]

2. ANALISIS DETAIL (DETAILED ANALYSIS):
- Kebutuhan Pasti (Firm Requirements):
  REQ-M-01: [Pernyataan kebutuhan terukur 1]
  REQ-M-02: [Pernyataan kebutuhan terukur 2]
- Daftar Modifikasi Awal (Preliminary Modification List):
  * Modul/File Kode: [Modul Controller Utama] (Modifikasi logic)
  * Basis Data      : [Tabel Utama - tambah kolom atribut baru]
  * Dokumentasi     : [User Manual Section 3.2]
- Strategi Pengujian (Test Strategy):
  * Level 1 (Unit Test)       : [Coverage min 80% pada modul terpengaruh]
  * Level 2 (Integration Test): [Uji API endpoint terpengaruh]
  * Level 3 (Acceptance Test) : [UAT skenario pengguna]
  * Uji Regresi              : [Uji ulang alur transaksi dari awal]

3. RENCANA IMPLEMENTASI (IMPLEMENTATION PLAN):
Target Rilis Block  : Rilis v1.3.0 (Block Release Q3)
Estimasi Effort Total: [45 Person-Hours]
Jadwal Target       : Coding: [YYYY-MM-DD] s/d [YYYY-MM-DD]
                      Testing: [YYYY-MM-DD] s/d [YYYY-MM-DD]
================================================================================
```

---

## FORM 3: SOFTWARE CHANGE AUTHORIZATION (SCA)

```
================================================================================
                  SOFTWARE CHANGE AUTHORIZATION (SCA)
================================================================================
No. SCA             : SCA-[YYYYMM]-[XXX]
No. MR Terkait      : MR-[YYYYMM]-[XXX]
Tanggal Otorisasi   : [YYYY-MM-DD]
Pengembang (Assignee): [Nama Software Engineer]
--------------------------------------------------------------------------------
1. RUANG LINGKUP PERUBAHAN DESAIN & KODE:
- Repositori Kode   : [Nama Repositori Kontrol Versi]
- Cabang Fitur      : [feature/MR-YYYYMM-XXX-fix-module]
- Modul Terpengaruh : [Daftar file yang diizinkan untuk diubah]

2. TRACEABILITY MATRIX (KEBUTUHAN -> DESAIN -> KODE):
+-----------------+---------------------+-----------------------------------+
| Kebutuhan (REQ) | Komponen Desain     | File Kode / Function              |
+-----------------+---------------------+-----------------------------------+
| REQ-M-01        | SDD-Section 4.1     | ModuleService.applyLogic()        |
| REQ-M-02        | DB-Schema v1.3      | migrations/20261105_add_attr.sql  |
+-----------------+---------------------+-----------------------------------+

3. VERIFIKASI SCM & SQA:
[x] Kode telah dicabang dari Baseline Utama yang sah.
[x] Inspeksi Desain & Kode telah dilaksanakan (IEEE Std 1028).
[x] SDF (Software Development Folder) telah diperbarui.

Otorisasi Oleh (CCB / Lead Maintainer): ____________________ Tanggal: _________
================================================================================
```

---

## FORM 4: TEST READINESS REVIEW (TRR) & TEST CHECKLIST

```
================================================================================
           TEST READINESS REVIEW (TRR) & TEST EXECUTION REPORT
================================================================================
Rilis Block Package : Release v[1.3.0]
Tanggal Peninjauan  : [YYYY-MM-DD]
Tim Penguji         : [Nama QA Lead & Tester]
--------------------------------------------------------------------------------
CHECKLIST KESIAPAN UJI (TEST READINESS CHECKLIST):
[ ] 1. Kode baru telah di-freeze dan berada di bawah kontrol SCM (Version Tagging).
[ ] 2. Hasil Inspeksi Kode (Code Inspection) bebas dari isu severitas Critical/Blocker.
[ ] 3. Unit Test & Integration Test lulus 100% (SDF Terverifikasi).
[ ] 4. Lingkungan Uji (Staging Environment) identik dengan konfigurasi Produksi.
[ ] 5. Dokumen Uji Sistem (Test Plan, Test Cases sesuai IEEE 829) siap digunakan.

HASIL EKSEKUSI PENGUJIHAN SISTEM (SYSTEM TEST RESULTS):
+-------------------+-------------+--------------+--------------------------+
| Jenis Pengujian   | Jumlah Uji  | Passed / Fail| Catatan Regresi / Issue  |
+-------------------+-------------+--------------+--------------------------+
| System Functional | 25 Case     | 25 / 0       | Lulus tanpa cacat        |
| Interface Test    | 10 Case     | 10 / 0       | Lulus                    |
| Regression Test   | 50 Case     | 49 / 1       | Anomali minor pada log   |
+-------------------+-------------+--------------+--------------------------+

Rekomendasi TRR Penerimaan: [ ] Layak Masuk UAT    [ ] Ditahan / Rework
QA Lead Approval          : ____________________ Tanggal: _________
================================================================================
```

---

## FORM 5: VERSION DESCRIPTION DOCUMENT (VDD)

```
================================================================================
                   VERSION DESCRIPTION DOCUMENT (VDD)
================================================================================
Nama Produk / Sistem: [Nama Sistem Perangkat Lunak]
Versi Rilis Baru    : v[1.3.0]
Versi Baseline Lama : v[1.2.0]
Tanggal Rilis       : [YYYY-MM-DD]
Dibuat Oleh (SCM)   : [Nama SCM Specialist]
--------------------------------------------------------------------------------
1. INVENTARIS PERUBAHAN (CHANGE INVENTORY):
Daftar MR / SCR yang diselesaikan dalam rilis ini:
+-------------------+-----------------+------------------+------------------+
| No. MR            | Tipe Maintenance| Ringkasan Perubahan| Modul Terpengaruh|
+-------------------+-----------------+------------------+------------------+
| MR-202611-001     | Corrective      | Perbaikan Bug    | OrderService.js  |
| MR-202611-004     | Adaptive        | Update API OS    | NetworkClient.js |
+-------------------+-----------------+------------------+------------------+

2. ELEMEN KONFIGURASI RILIS (SOFTWARE MATERIAL):
- Source Code Archive : `release-v1.3.0-src.tar.gz`
- Executable / Binary : `app-v1.3.0-build`
- Database Migration  : `db_migration_v1.3.0.sql`
- User Documentation  : `User_Manual_v1.3.0.pdf`

3. AUDIT KONFIGURASI:
- Functional Configuration Audit (FCA): Lulus pada [YYYY-MM-DD] (Laporan #FCA-1.3.0)
- Physical Configuration Audit (PCA)  : Lulus pada [YYYY-MM-DD] (Laporan #PCA-1.3.0)

4. INSTRUKSI INSTALASI & ROLLBACK:
- Prosedur Deployment: [Jelaskan langkah deployment]
- Prosedur Rollback  : [Langkah-langkah pemulihan ke versi baseline v1.2.0 jika gagal]

Disetujui Oleh SCM Lead  : ____________________ Tanggal: _________
Disetujui Oleh Pelanggan : ____________________ Tanggal: _________
================================================================================
```
