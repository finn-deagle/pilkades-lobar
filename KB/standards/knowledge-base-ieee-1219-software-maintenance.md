# Knowledge Base: Pemeliharaan Perangkat Lunak (Software Maintenance)
**Standar Acuan: IEEE Std 1219-1998 (IEEE Standard for Software Maintenance)**

---

## 1. Ikhtisar & Ruang Lingkup (Overview & Scope)

### 1.1 Definisi Pemeliharaan Perangkat Lunak
Pemeliharaan perangkat lunak (*software maintenance*) didefinisikan sebagai modifikasi produk perangkat lunak setelah penyerahan (*delivery*) untuk memperbaiki kesalahan (*correct faults*), meningkatkan kinerja atau atribut lainnya (*improve performance or attributes*), atau menyesuaikan produk dengan lingkungan yang dimodifikasi (*adapt to a modified environment*) [cite: 27].

### 1.2 Ruang Lingkup & Penerapan Standar
* **Standar IEEE Std 1219-1998** mendefinisikan proses iteratif untuk mengelola dan melaksanakan aktivitas pemeliharaan perangkat lunak [cite: 16].
* Standar ini dapat diterapkan pada produk perangkat lunak tanpa dibatasi oleh ukuran, kompleksitas, tingkat krusial (*criticality*), maupun jenis aplikasi [cite: 16].
* **Perencanaan Pemeliharaan**: Perencanaan pemeliharaan idealnya dimulai sejak tahap perencanaan pengembangan perangkat lunak (*development stage*) [cite: 16].
* **Independensi Model Pengembangan**: Standar ini tidak mensyaratkan model siklus hidup pengembangan tertentu (misalnya *waterfall*, *spiral*, dsb.) [cite: 17].

---

## 2. Klasifikasi & Kategori Pemeliharaan

Pemeliharaan perangkat lunak diklasifikasikan ke dalam 5 tipe utama [cite: 24, 25, 26, 68]:

| Tipe Pemeliharaan | Definisi & Karakteristik | Pemicu (Trigger) |
| :--- | :--- | :--- |
| **Corrective Maintenance** | Modifikasi reaktif setelah *delivery* untuk mengoreksi kesalahan/cacat (*discovered faults*) yang ditemukan pada perangkat lunak [cite: 25]. | Laporan cacat (*bug report*), koreksi logika/kode [cite: 25]. |
| **Adaptive Maintenance** | Modifikasi setelah *delivery* agar produk perangkat lunak tetap dapat digunakan dalam lingkungan komputasi yang berubah atau telah diubah (misal: OS baru, DBMS baru, regulasi baru) [cite: 24, 137]. | Perubahan *hardware*, OS, jaringan, atau aturan eksternal [cite: 80, 137]. |
| **Perfective Maintenance** | Modifikasi setelah *delivery* untuk meningkatkan kinerja (*performance*), efisiensi, atau kemudahan pemeliharaan (*maintainability*) tanpa mengubah fungsi dasar [cite: 26]. | Permintaan peningkatan kecepatan, refactoring, perbaikan dokumentasi [cite: 26, 87]. |
| **Emergency Maintenance** | Pemeliharaan korektif yang tidak terjadwal (*unscheduled corrective maintenance*) yang dilakukan secara cepat untuk menjaga sistem tetap beroperasi (*keep system operational*) saat terjadi kegagalan kritis [cite: 25]. | System crash, kegagalan operasional kritis [cite: 25]. |
| **Preventive Maintenance** | Modifikasi yang dilakukan untuk mencegah potensi masalah sebelum masalah tersebut benar-benar terjadi [cite: 68]. | Temuan risiko, analisis keausan struktur kode [cite: 68]. |

---

## 3. Siklus Hidup Proses Pemeliharaan (7 Fase IEEE Std 1219)

Proses pemeliharaan perangkat lunak menurut IEEE Std 1219-1998 terdiri dari **7 fase utama** [cite: 30]:

```
[1. Problem ID/Classification] ──> [2. Analysis] ──> [3. Design]
                                                          │
[7. Delivery] <── [6. Acceptance Test] <── [5. System Test] <── [4. Implementation]
```

---

### 3.1 Fase 1: Identification, Classification, and Prioritization (Identifikasi, Klasifikasi, & Prioritisasi Masalah)

* **Tujuan**: Menerima, mengidentifikasi, mengklasifikasikan, mengevaluasi, dan memberikan peringkat prioritas awal pada setiap Permintaan Modifikasi (*Modification Request* / MR) [cite: 30].
* **Input**: Modification Request (MR) / System Change Request (SCR) [cite: 31, 32].
* **Proses**:
  1. Memberikan nomor identifikasi unik (*MR ID*) [cite: 31].
  2. Mengklasifikasikan tipe pemeliharaan (*Corrective, Adaptive, Perfective, Emergency*) [cite: 30, 31, 32].
  3. Menganalisis MR untuk menentukan apakah akan diterima (*accept*), ditolak (*reject*), atau dievaluasi lebih lanjut (*further evaluate*) [cite: 32].
  4. Membuat estimasi awal besaran/skala modifikasi (*preliminary size/magnitude estimate*) [cite: 32].
  5. Menentukan peringkat prioritas awal [cite: 32].
  6. Mengalokasikan MR ke dalam paket pengelompokan modifikasi (*block of modifications / release package*) [cite: 32].
* **Kontrol (Control)**:
  * Identifikasi unik MR dan pencatatan seluruh status/proses ke dalam repositori pemeliharaan (*configuration status accounting / CSA*) [cite: 34, 35, 120].
* **Output**:
  * Validated MR [cite: 32, 35].
  * Hasil determinasi proses (pernyataan masalah, evaluasi, prioritas awal, jenis pemeliharaan, data verifikasi, estimasi sumber daya awal) [cite: 35].

---

### 3.2 Fase 2: Analysis (Analisis)

* **Tujuan**: Mempelajari kelayakan (*feasibility*) dan ruang lingkup modifikasi serta menyusun rencana awal untuk desain, implementasi, pengujian, dan penyerahan [cite: 36].
* **Input**: Validated MR, informasi repositori, estimasi sumber daya awal, serta dokumentasi proyek/sistem [cite: 37, 38].
* **Subproses**:
  1. **Feasibility Analysis (Analisis Kelayakan)**:
     * Menyusun *Feasibility Report* (FR) yang mencakup: dampak modifikasi, alternatif solusi (termasuk prototyping), analisis kebutuhan konversi, implikasi keselamatan/keamanan (*safety & security*), faktor manusia (*human factors*), biaya jangka pendek & panjang, serta nilai manfaat (*benefit value*) [cite: 39].
  2. **Detailed Analysis (Analisis Detail)**:
     * Menentukan kebutuhan pasti modifikasi (*firm requirements*) [cite: 40].
     * Mengidentifikasi elemen yang terkena dampak modifikasi (*preliminary modification list*) pada kode, spesifikasi, basis data, dan dokumentasi [cite: 40].
     * Mengidentifikasi isu keselamatan dan keamanan (*safety & security*) [cite: 40].
     * Merumuskan strategi pengujian 3 tingkat (*element test, integration test, functional acceptance test*) beserta kebutuhan pengujian regresi (*regression test*) [cite: 40, 41].
     * Menyusun rencana implementasi awal (*preliminary implementation plan*) [cite: 40, 41].
* **Kontrol (Control)**:
  * Pengambilan versi dokumentasi dari kontrol konfigurasi [cite: 42].
  * Peninjauan teknis (*technical review*) untuk mengevaluasi kelayakan teknis & ekonomis [cite: 42, 43].
  * Analisis risiko (*risk analysis*) di akhir fase dan revisi estimasi sumber daya [cite: 43].
* **Output**:
  * Feasibility Report (FR) [cite: 44].
  * Detailed Analysis Report [cite: 44].
  * Updated Requirements (termasuk daftar keterlacakan / *traceability list*) [cite: 44].
  * Preliminary Modification List [cite: 44].
  * Test Strategy [cite: 44].
  * Implementation Plan [cite: 44].

---

### 3.3 Fase 3: Design (Desain)

* **Tujuan**: Merancang modifikasi pada sistem berdasarkan hasil analisis, dokumentasi sistem, dan kode sumber yang ada [cite: 44].
* **Input**: Hasil fase analisis (analisis detail, kebutuhan terbarui, daftar modifikasi awal, strategi pengujian, rencana implementasi), dokumentasi sistem, kode sumber, dan basis data [cite: 44, 46].
* **Proses**:
  1. Mengidentifikasi modul perangkat lunak yang terpengaruh [cite: 46].
  2. Memodifikasi dokumentasi modul (diagram alur data/kontrol, skematik, *program design language* / PDL) [cite: 46].
  3. Membuat kasus uji (*test cases*) untuk desain baru (termasuk isu keselamatan & keamanan) [cite: 47].
  4. Mengidentifikasi/membuat pengujian regresi (*regression tests*) [cite: 47].
  5. Mengidentifikasi kebutuhan pembaruan dokumentasi pengguna/sistem [cite: 47].
  6. Memperbarui daftar modifikasi (*modification list*) [cite: 47].
* **Kontrol (Control)**:
  * Memverifikasi bahwa desain baru didokumentasikan sebagai *Software Change Authorization* (SCA) sesuai IEEE Std 1042-1987 [cite: 47, 48].
  * Melaksanakan inspeksi perangkat lunak (*software inspection*) sesuai IEEE Std 1028-1997 [cite: 48].
  * Melengkapi keterlacakan kebutuhan ke desain (*requirements-to-design traceability*) [cite: 48].
* **Output**:
  * Revised Modification List [cite: 48].
  * Updated Design Baseline [cite: 49].
  * Updated Test Plans [cite: 49].
  * Verified Requirements [cite: 49].
  * Revised Implementation Plan [cite: 49].
  * Documented Constraints and Risks [cite: 49].

---

### 3.4 Fase 4: Implementation (Implementasi)

* **Tujuan**: Memodifikasi kode sumber, melakukan pengujian unit, integrasi, analisis risiko berkala, dan tinjauan kesiapan pengujian sistem [cite: 49, 51, 52, 53].
* **Input**: Hasil fase desain, kode sumber eksisting, basis data, dan dokumentasi sistem [cite: 49, 51].
* **Subproses**:
  1. **Coding and Unit Testing**: Mengimplementasikan perubahan kode dan menjalankan uji unit serta SQA/V&V [cite: 52].
  2. **Integration**: Mengintegrasikan kode terubah ke sistem, menjalankan uji integrasi dan uji regresi [cite: 52].
  3. **Risk Analysis and Review**: Melaksanakan analisis risiko secara berkala selama implementasi [cite: 53].
  4. **Test-Readiness Review (TRR)**: Melaksanakan tinjauan kesiapan pengujian sesuai IEEE Std 1028-1997 untuk menilai kesiapan uji sistem [cite: 53].
* **Kontrol (Control)**:
  * Inspeksi kode (*code inspection*) sesuai IEEE Std 1028-1997 [cite: 54].
  * Memastikan pengujian unit dan integrasi didokumentasikan dalam *Software Development Folder* (SDF) [cite: 54].
  * Memverifikasi kode baru ditempatkan di bawah kontrol SCM [cite: 54, 55].
  * Memverifikasi keterlacakan desain ke kode (*design-to-code traceability*) [cite: 55].
* **Output**:
  * Updated Software [cite: 55].
  * Updated Design, Test, User, and Training Documentation [cite: 55].
  * Statement of Risk and Impact to Users [cite: 55].
  * Test-Readiness Review Report [cite: 55].

---

### 3.5 Fase 5: System Test (Pengujian Sistem)

* **Tujuan**: Melakukan pengujian sistem secara menyeluruh pada sistem yang terintegrasi penuh untuk memastikan modifikasi berfungsi dengan benar dan tidak menimbulkan cacat baru [cite: 56, 58].
* **Input**: Test-Readiness Review Report, dokumentasi pengujian (rencana, kasus uji, prosedur uji sistem sesuai IEEE Std 829-1998), dokumentasi pengguna, dan sistem terbarui [cite: 57, 58].
* **Proses**:
  1. *System Functional Testing* [cite: 58].
  2. *Interface Testing* [cite: 58].
  3. *Regression Testing* [cite: 56, 58].
  4. *Test-Readiness Review* untuk pengujian penerimaan [cite: 59].
* **Kontrol (Control)**:
  * Pengujian dilakukan oleh fungsi pengujian independen (*independent test function*) atau SQA [cite: 59].
  * Kode sumber, listing, MR, dan dokumentasi pengujian berada di bawah kontrol SCM [cite: 59].
  * Pelanggan berpartisipasi dalam peninjauan kesiapan uji penerimaan [cite: 59].
* **Output**:
  * Tested and Fully Integrated System [cite: 60].
  * Test Report [cite: 60].
  * Test-Readiness Review Report [cite: 60].

---

### 3.6 Fase 6: Acceptance Test (Pengujian Penerimaan)

* **Tujuan**: Memastikan bahwa produk modifikasi memenuhi kepuasan pelanggan/pengguna akhir [cite: 60, 101].
* **Input**: Test-Readiness Review Report, sistem terintegrasi penuh, rencana/kasus/prosedur uji penerimaan [cite: 61, 62].
* **Proses**:
  1. Pengujian fungsi tingkat penerimaan (*functional acceptance test*) [cite: 62].
  2. Pengujian interoperabilitas (*interoperability testing*) [cite: 62].
  3. Pengujian regresi (*regression testing*) [cite: 62].
* **Kontrol (Control)**:
  * Dilakukan oleh pelanggan, pengguna akhir, atau pihak ketiga yang ditunjuk [cite: 60].
  * Pelaksanaan *Functional Configuration Audit* (FCA) sesuai IEEE Std 1028-1997 [cite: 63, 64].
  * Penetapan *System Baseline* baru [cite: 63, 64].
  * Dokumentasi uji penerimaan ditempatkan di bawah SCM [cite: 63].
* **Output**:
  * New System Baseline [cite: 64].
  * FCA Report [cite: 64].
  * Acceptance Test Report [cite: 64].

---

### 3.7 Fase 7: Delivery (Penyerahan)

* **Tujuan**: Menyerahkan sistem perangkat lunak yang telah diuji dan diterima kepada komunitas pengguna [cite: 64, 65].
* **Input**: Versi sistem teruji dan diterima yang merepresentasikan baseline baru [cite: 65].
* **Proses**:
  1. Pelaksanaan *Physical Configuration Audit* (PCA) [cite: 65].
  2. Pemberitahuan kepada komunitas pengguna (*notify user community*) [cite: 65].
  3. Pembuatan versi arsip untuk cadangan (*archival backup*) [cite: 65].
  4. Pelaksanaan instalasi dan pelatihan di fasilitas pelanggan (*installation & training*) [cite: 65].
* **Kontrol (Control)**:
  * Penyusunan laporan PCA [cite: 66, 67].
  * Penyelesaian *Version Description Document* (VDD) sesuai IEEE Std 1042-1987 [cite: 66, 67].
  * Pembaruan basis data *status accounting* [cite: 66].
  * Penempatan seluruh konten rilis di bawah kontrol SCM [cite: 66].
* **Output**:
  * PCA Report [cite: 67].
  * Version Description Document (VDD) [cite: 67].

---

## 4. Proses Pendukung (Supporting Processes)

### 4.1 Software Configuration Management (SCM)
SCM merupakan elemen paling krusial dalam pemeliharaan untuk mencegah kekacauan (*chaos*) [cite: 118, 119]. SCM bertanggung jawab atas:
* **Configuration Identification**: Menentukan struktur baseline dan nomor versi modul/dokumen [cite: 118, 122].
* **Change Control**: Mengelola alur persetujuan MR dan Software Change Authorization (SCA) [cite: 47, 118].
* **Configuration Status Accounting (CSA)**: Memantau dan mencatat status setiap MR dalam repositori [cite: 118, 120].
* **Configuration Audits**: Melakukan *Functional Configuration Audit* (FCA) pada uji penerimaan dan *Physical Configuration Audit* (PCA) saat penyerahan [cite: 63, 65, 118].
* **Release Management**: Menggabungkan kelompok MR yang disetujui ke dalam *Software Engineering Release Package* (Block Change) [cite: 32, 121].

### 4.2 Software Quality Assurance (SQA) & V&V
* **SQA (IEEE Std 730-1998)**: Memastikan proses pemeliharaan mematuhi rencana pemeliharaan, standar koding, pengujian regresi, revalidasi, dan rekertifikasi [cite: 20, 107, 108].
* **V&V (IEEE Std 1012-1998)**: Memverifikasi dan memvalidasi bahwa setiap perubahan kebutuhan teracak secara konsisten hingga kode dan pengujian [cite: 21, 107].

---

## 5. Manajemen Risiko Pemeliharaan (Maintenance Risk Assessment)

Risiko pemeliharaan didefinisikan sebagai potensi kerugian akibat kegagalan dalam periode waktu tertentu [cite: 69, 109]. Prosedur penilaian risiko meliputi 3 tahap utama [cite: 110]:

1. **External Exposure Identification**:
   * Mengidentifikasi bahaya lingkungan (*environmental hazards*) [cite: 111].
   * Menganalisis urutan kecelakaan (*accident sequences*) menggunakan *event trees* [cite: 112].
   * *Failure Mode Analysis* menggunakan *fault trees* [cite: 112].
   * *Consequence Analysis* untuk mengukur besarnya dampak kerugian [cite: 112].
2. **Structural Exposure Analysis**:
   * Mengidentifikasi *software failure modes* dan menentukan potensi cacat produk (*workproduct fault potential*) [cite: 113, 114].
   * Menghitung tingkat paparan produk (*workproduct exposure*) [cite: 114].
3. **Software Failure Likelihood Estimation**:
   * Memperkirakan probabilitas kegagalan berdasarkan jumlah cacat, frekuensi eksekusi operasional, dan kompleksitas kode [cite: 115].

---

## 6. Teknologi & Re-Engineering (Annex B)

Ketika dokumentasi sistem tidak memadai dan kode sumber adalah satu-satunya representasi yang andal, teknik **Reverse Engineering** dan **Re-engineering** sangat direkomendasikan [cite: 38, 141].

### 6.1 Re-engineering & CARE
* **Reverse Engineering**: Mengabstraksi kode sumber ke tingkat dokumentasi skematik tanpa mengubah fungsi sistem [cite: 140].
* **Forward Engineering**: Membangun kembali sistem berdasarkan struktur baru yang telah diperbaiki [cite: 140].
* **CARE (Computer-Assisted Re-Engineering)**: Perangkat lunak otomatis untuk mendukung proses reverse dan forward engineering [cite: 28, 141].

### 6.2 Reverse Engineering Program Schematics
Proses reverse engineering dilakukan melalui 2 tingkatan [cite: 144]:
1. **In-the-Small (Tingkat Unit)**:
   * Diseksi kode sumber menjadi *Formal Units* (unit entrance, exit, subroutine, transiting, branching, rooting) [cite: 144, 147].
   * Deklarasi *Functional Units* dan pembuatan *I/O Schematics* [cite: 144, 147].
2. **In-the-Large (Tingkat Sistem)**:
   * Deklarasi *Linear Program Circuits* (LC) [cite: 144, 147].
   * Deklarasi *Program Applications* [cite: 144, 147].
   * Pembuatan *Anatomy of System* (peta menyeluruh seluruh aplikasi dan sirkuit program) [cite: 144, 147].

---

## 7. Metrik Pemeliharaan (Maintenance Metrics)

Terdapat 3 pendorong biaya utama (*cost drivers*) dalam pemeliharaan: **Dokumentasi, Komunikasi/Koordinasi, dan Pengujian** [cite: 133]. Metrik pemeliharaan diukur untuk mengelola proses dan kualitas produk [cite: 17, 130].

### Profil Kompleksitas Program (Complexity Profile) [cite: 134, 135]:
* Ukuran program (jumlah instruksi / SLOC / Function Points) [cite: 132, 134].
* Jumlah modul dan rata-rata ukuran modul [cite: 134, 135].
* Jumlah variabel global dan rata-rata modul yang mengakses variabel global [cite: 135].
* Batas modul: Modul yang melebihi 50 statement atau melebihi 10 perbandingan (*compares*) harus ditandai untuk perbaikan [cite: 135].

---

## 8. Kebijakan Penggantian Perangkat Lunak (Software Replacement Policy)

Sistem yang sudah tua (*aging system*) tidak dapat dipertahankan selamanya. Manajemen harus mempertimbangkan penggantian sistem (*system replacement*) daripada pemeliharaan jika menemukan kondisi berikut [cite: 89, 136, 137]:

1. Tingkat kegagalan atau terhentinya sistem (*system outage/failure rate*) sangat tinggi [cite: 137].
2. Usia kode sumber melebihi $N$ tahun [cite: 137].
3. Adanya kebutuhan perangkat keras (*hardware*) baru [cite: 137].
4. Struktur logika atau arsitektur sistem terlalu kompleks dan rapuh (*tangled logic*) [cite: 137].
5. Kebutuhan sumber daya komputasi yang berlebihan [cite: 137].
6. Dokumentasi atau spesifikasi desain hilang, tidak lengkap, atau tidak lagi akurat [cite: 137].

---

## 9. Panduan Kepatuhan IEEE/EIA 12207.1-1997 (Annex D)

Untuk memenuhi kepatuhan penuh terhadap *Life Cycle Data* **IEEE/EIA 12207.1-1997 (Clause 6.8)**, dokumen Rencana Pemeliharaan (*Software Maintenance Plan*) harus memuat elemen generic plan dan specific content [cite: 163, 167, 170, 174]:
* **Generic Content**: Tanggal terbit, status, ruang lingkup, organisasi penerbit, referensi acuan, wewenang persetujuan, jadwal, estimasi, alokasi sumber daya, tanggung jawab, manajemen risiko, kontrol kualitas rencana, serta prosedur perubahan [cite: 171, 172].
* **Specific Activities**: Implementasi proses pemeliharaan, analisis masalah & modifikasi, implementasi modifikasi, peninjauan/penerimaan pemeliharaan, migrasi sistem (*system migration*), dan purnatugas perangkat lunak (*software retirement*) [cite: 175].

---
*Knowledge Base ini disusun berdasarkan IEEE Std 1219-1998 sebagai acuan standar rekayasa pemeliharaan perangkat lunak.*
