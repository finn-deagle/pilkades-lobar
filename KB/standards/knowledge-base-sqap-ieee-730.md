# Knowledge Base: Software Quality Assurance Plan (SQAP) berdasarkan IEEE Std 730-1998

Dokumen Knowledge Base ini menyajikan panduan komprehensif, terstruktur, dan mendalam mengenai penyusunan, penerapan, serta evaluasi **Software Quality Assurance Plan (SQAP)** berdasarkan standar internasional **IEEE Std 730-1998** (*IEEE Standard for Software Quality Assurance Plans*) dan kesesuaiannya dengan **IEEE/EIA 12207.1-1997**.

---

## 1. Ikhtisar & Ruang Lingkup (Overview & Scope)

### 1.1 Tujuan Utama
Tujuan utama dari IEEE Std 730-1998 adalah menyediakan **persyaratan minimum yang seragam dan dapat diterima** untuk penyusunan dan isi dari *Software Quality Assurance Plan* (SQAP) [17, 18]. Standar ini memberikan kerangka kerja baku untuk merencanakan dan mengukur seluruh tindakan sistematis yang diperlukan guna memberikan keyakinan yang memadai bahwa produk perangkat lunak memenuhi persyaratan teknis yang ditetapkan [10, 18, 28].

### 1.2 Penerapan & Tingkat Kritis Software
* **Critical Software**: Standar ini berlaku secara penuh untuk pengembangan dan pemeliharaan perangkat lunak kritis (*critical software*), yaitu perangkat lunak yang jika mengalami kegagalan (*failure*) dapat berdampak langsung pada keselamatan jiwa (*safety*), atau mengakibatkan kerugian finansial maupun sosial yang sangat besar [8, 19, 27].
* **Non-critical Software / Pre-developed Software**: Untuk perangkat lunak non-kritis atau perangkat lunak yang sudah dikembangkan sebelumnya (*legacy/COTS software*), sebagian persyaratannya (*subset of requirements*) dapat disesuaikan dan diterapkan [18, 19].
* **Firmware**: Dalam standar ini, *firmware* dikategorikan dan diperlakukan sepenuhnya sebagai perangkat lunak [9].

### 1.3 Tiga Kelompok Pemangku Kepentingan (Stakeholders)
IEEE Std 730-1998 dirancang untuk melayani kebutuhan tiga kelompok utama [9, 10]:
1. **Pengguna (User)**: Membutuhkan jaminan bahwa produk dalam proses pengembangan secara bertahap memperoleh atribut kualitas yang dipersyaratkan. Pengguna tidak boleh pasif dan hanya mengandalkan pengujian di akhir proyek [9].
2. **Pengembang (Developer)**: Membutuhkan standar yang stabil sebagai basis perencanaan dan pengukuran kinerja. Tanpa kerangka kerja yang stabil, peningkatan kualitas (*improvement*) yang hemat biaya tidak dapat dilakukan [10].
3. **Masyarakat Umum (Public)**: Terkena dampak langsung atau tidak langsung dari penggunaan perangkat lunak (misalnya nasabah bank atau penumpang sistem reservasi). Pengembang dan pengguna harus dapat membuktikan bahwa mereka bertindak secara profesional dan bijaksana (*prudent professional manner*) untuk menjamin atribut kualitas perangkat lunak [10].

---

## 2. Definisi, Akronim & Metrik Kualitas

### 2.1 Definisi Penting
* **Quality Assurance (QA)**: Pola tindakan terencana dan sistematis yang diperlukan untuk memberikan keyakinan memadai bahwa suatu item atau produk sesuai dengan persyaratan teknis yang telah ditetapkan [28].
* **Critical Software**: Perangkat lunak yang kegagalannya berdampak pada keselamatan atau menyebabkan kerugian finansial/sosial yang besar [27].
* **Software**: Mencakup program komputer, *firmware*, dokumentasi, data, dan pernyataan kontrol eksekusi (seperti *command files* atau JCL) [26].

### 2.2 Metrik Kualitas Produk & Proses (Metrics)
Standar mewajibkan penggunaan metrik spesifik untuk mengukur kualitas proses dan produk perangkat lunak [43]:
1. **Branch Metric**: Rasio jumlah modul yang setiap jalurnya (*branch*) telah dieksekusi minimal satu kali terhadap total jumlah modul [26].
2. **Decision Point Metric**: Rasio jumlah modul yang semua kondisi valid dan minimal satu kondisi tidak valid pada setiap *decision point*-nya telah diproses dengan benar, terhadap total jumlah modul [27].
3. **Domain Metric**: Rasio jumlah modul yang sampel masukan valid dan tidak valid pada setiap kelas data masukan telah diproses dengan benar, terhadap total jumlah modul [27].
4. **Error Message Metric**: Rasio jumlah pesan kesalahan yang telah didemonstrasikan secara formal terhadap total jumlah pesan kesalahan yang ada [28].
5. **Requirements Demonstration Metric**: Rasio jumlah kebutuhan terpisah dalam SRS yang telah berhasil didemonstrasikan terhadap total kebutuhan terpisah dalam SRS [28].

### 2.3 Daftar Akronim Standar
* **CDR**: *Critical Design Review* [29]
* **PDR**: *Preliminary Design Review* [29]
* **SCMP / SCMPR**: *Software Configuration Management Plan / Review* [29]
* **SDD**: *Software Design Description* [29]
* **SQA / SQAP**: *Software Quality Assurance / Plan* [29]
* **SRR**: *Software Requirements Review* [29]
* **SRS**: *Software Requirements Specification* [29]
* **SVVP / SVVPR / SVVR**: *Software Verification and Validation Plan / Review / Report* [29, 30]
* **UDR**: *User Documentation Review* [30]

---

## 3. Struktur & Isi Wajib Dokumen SQAP (15 Bagian Utama)

Agar patuh (*compliant*) terhadap IEEE Std 730-1998, dokumen SQAP **wajib memuat 15 bagian** dalam urutan berikut [30, 31]. Jika ada bagian yang tidak relevan, penulis wajib mencantumkan kalimat: *"This section is not applicable to this plan"* disertai alasan pengecualiannya [30]. Jika urutan diubah, tabel pemetaan (*cross-reference*) wajib disediakan di bagian akhir dokumen [30].

```
DOKUMEN SQAP (IEEE Std 730-1998)
├── 1. Purpose
├── 2. Reference Documents
├── 3. Management
├── 4. Documentation
├── 5. Standards, Practices, Conventions, and Metrics
├── 6. Reviews and Audits
├── 7. Test
├── 8. Problem Reporting and Corrective Action
├── 9. Tools, Techniques, and Methodologies
├── 10. Code Control
├── 11. Media Control
├── 12. Supplier Control
├── 13. Records Collection, Maintenance, and Retention
├── 14. Training
└── 15. Risk Management
```

---

### Bagian 1: Purpose (Tujuan SQAP)
* Menentukan tujuan spesifik dan ruang lingkup SQAP [32].
* Mengidentifikasi nama produk/item perangkat lunak yang dicakup dan rencana penggunaannya [32].
* Menentukan bagian dari *software life cycle* yang dicakup oleh SQAP untuk setiap item perangkat lunak [32].

### Bagian 2: Reference Documents (Dokumen Acuan)
* Daftar lengkap seluruh dokumen, standar, regulasi, atau spesifikasi yang dirujuk dalam teks SQAP [33].

### Bagian 3: Management (Manajemen SQA)
Memuat deskripsi organisasi, tugas, dan tanggung jawab SQA [34]:
1. **Organization**: Menggambarkan struktur organisasi yang mengendalikan kualitas. Wajib menegaskan **independensi organisasi** (*organizational independence*) antara tim SQA dengan tim pengembang/pengguna software [34].
2. **Tasks**: Menguraikan seluruh tugas SQA sepanjang siklus hidup, urutan pelaksanaan, serta hubungannya dengan titik periksa utama (*major checkpoints*) [35].
3. **Responsibilities**: Mengidentifikasi unit/elemen organisasi yang bertanggung jawab atas setiap tugas [35].

---

### Bagian 4: Documentation (Dokumentasi)
Mengidentifikasi dokumentasi yang mengatur pengembangan, verifikasi & validasi (V&V), penggunaan, serta pemeliharaan perangkat lunak [35, 36].

#### Persyaratan Minimum Dokumentasi (Minimum Requirements):
1. **Software Requirements Specification (SRS)**: Menguraikan fungsi, kinerja, batasan desain, atribut, dan antarmuka eksternal secara jelas dan dapat diverifikasi secara objektif [37].
2. **Software Design Description (SDD)**: Menggambarkan struktur perangkat lunak untuk memenuhi SRS. Dibuat bertahap: *Preliminary/Top-Level SDD* lalu diperluas menjadi *Detailed SDD* [38].
3. **Software Verification and Validation Plan (SVVP)**: Menentukan metode (inspeksi, analisis, demonstrasi, pengujian) untuk [39]:
   * **Verifikasi**: Memastikan SRS disetujui, SRS terimplementasi di SDD, dan SDD terimplementasi di kode [39].
   * **Validasi**: Memastikan kode saat dieksekusi memenuhi seluruh kebutuhan dalam SRS [39].
4. **Software Verification and Validation Report (SVVR)**: Melaporkan hasil eksekusi dari SVVP [40].
5. **User Documentation**: Manual/panduan pengguna yang menjelaskan data masukan, instruksi kontrol, batasan program, serta pesan kesalahan [40]. *(Perangkat lunak tertanam/embedded tanpa interaksi pengguna dikecualikan)* [40].
6. **Software Configuration Management Plan (SCMP)**: Menentukan metode identifikasi item konfigurasi, pengendalian perubahan, dan pelaporan status [41].

*Dokumentasi Tambahan*: Software Development Plan (SDP), Software Project Management Plan (SPMP), Standards and Procedures Manual, Software Maintenance Manual [41].

---

### Bagian 5: Standards, Practices, Conventions, and Metrics
* Menentukan standar, praktik, konvensi, dan metrik yang diterapkan pada aktivitas teknis, desain, serta pemrograman [42].
* Menjelaskan bagaimana kepatuhan terhadap standar tersebut dipantau dan dijamin [42].
* **Cakupan Minimum**:
  1. *Documentation standards* [43]
  2. *Logic structure standards* [43]
  3. *Coding standards* [43]
  4. *Commentary standards* [43]
  5. *Testing standards and practices* [43]
  6. *Software Quality Metrics* (Branch, Decision Point, Domain, Error Message, Requirements Demonstration Metrics) [43].

---

### Bagian 6: Reviews and Audits (Tinjauan dan Audit)
Menentukan tinjauan teknis, tinjauan manajerial, dan audit yang harus dilaksanakan, tata cara pelaksanaan, serta tindakan susulan (*corrective actions*) [43, 44].

#### 10 Peninjauan & Audit Wajib (Minimum Requirements):
1. **Software Requirements Review (SRR)**: Memastikan kecukupan dan kelayakan kebutuhan dalam SRS [44].
2. **Preliminary Design Review (PDR)**: Evaluasi kecukupan teknis rancangan tingkat atas (*top-level design*) pada preliminary SDD [44].
3. **Critical Design Review (CDR)**: Evaluasi kecukupan rancangan rinci (*detailed design*) pada detailed SDD dalam memenuhi SRS [45].
4. **Software Verification and Validation Plan Review (SVVPR)**: Evaluasi kelengkapan dan kecukupan metode V&V dalam SVVP [46].
5. **Functional Audit**: Audit sebelum pengiriman software untuk memverifikasi bahwa **semua kebutuhan SRS telah dipenuhi** [46].
6. **Physical Audit**: Audit untuk memverifikasi bahwa software dan dokumentasinya konsisten secara internal dan siap dikirim [46].
7. **In-process Audits**: Audit sampel desain selama proses berjalan untuk memverifikasi konsistensi [46]:
   * Kode vs Dokumentasi Desain [47]
   * Spesifikasi Antarmuka (Hardware & Software) [47]
   * Implementasi Desain vs Kebutuhan Fungsional [47]
   * Kebutuhan Fungsional vs Deskripsi Pengujian [47].
8. **Managerial Reviews**: Tinjauan berkala oleh unit independen atau pihak ketiga kualifikasi untuk mengevaluasi pelaksanaan seluruh rencana SQAP [47].
9. **Software Configuration Management Plan Review (SCMPR)**: Evaluasi kecukupan metode manajemen konfigurasi dalam SCMP [48].
10. **Post-mortem Review**: Tinjauan di akhir proyek untuk mengevaluasi seluruh aktivitas pengembangan dan memberikan rekomendasi perbaikan [48].

*Audit/Review Tambahan*: **User Documentation Review (UDR)** untuk mengevaluasi kejelasan, kelengkapan, dan kebenaran panduan pengguna [48].

---

### Bagian 7: Test (Pengujian)
* Menentukan seluruh pengujian yang **tidak dicakup dalam SVVP** serta menjelaskan metode yang digunakan [49].

### Bagian 8: Problem Reporting and Corrective Action
* Menjelaskan praktik dan prosedur untuk melaporkan, melacak, dan menyelesaikan masalah pada item perangkat lunak maupun pada proses pengembangan/pemeliharaan [49].
* Menentukan tanggung jawab organisasi dalam penanganan masalah [50].

### Bagian 9: Tools, Techniques, and Methodologies
* Mengidentifikasi alat bantu khusus (*special software tools*), teknik, dan metodologi yang mendukung SQA, beserta tujuan dan cara penggunaannya [50].

### Bagian 10: Code Control
* Menentukan metode dan fasilitas untuk memelihara, menyimpan, mengamankan, dan mendokumentasikan versi software yang terkendali selama siklus hidup (dapat merujuk ke SCMP) [50].

### Bagian 11: Media Control
* Menentukan metode untuk mengidentifikasi media fisik produk/data, prosedur *backup/restore*, serta perlindungan media dari akses tidak sah atau kerusakan fisik (dapat merujuk ke SCMP) [51].

### Bagian 12: Supplier Control (Pengendalian Pemasok)
* Menentukan ketentuan untuk menjamin bahwa perangkat lunak yang disediakan oleh pemasok/vendor memenuhi persyaratan [52].
* Menjamin pemasok menerima persyaratan yang adekuat dan lengkap [52].
* Mewajibkan pemasok perangkat lunak baru untuk menyiapkan dan menerapkan SQAP sesuai standar ini [52].

### Bagian 13: Records Collection, Maintenance, and Retention
* Mengidentifikasi dokumentasi SQA yang harus disimpan, metode pengamanan/pemeliharaan, serta jangka waktu penyimpanan (*retention period*) [53].

### Bagian 14: Training (Pelatihan)
* Mengidentifikasi aktivitas pelatihan yang diperlukan untuk memenuhi kebutuhan pelaksanaan SQAP [53].

### Bagian 15: Risk Management (Manajemen Risiko)
* Menentukan metode dan prosedur untuk mengidentifikasi, menilai, memantau, dan mengendalikan risiko yang timbul selama siklus hidup perangkat lunak [54].

---

## 4. Pedoman Kesesuaian dengan IEEE/EIA 12207.1-1997 (Annex A)

### 4.1 Korelasi Proses & Data
Annex A menjelaskan bagaimana dokumen SQAP yang patuh pada IEEE Std 730-1998 dapat memenuhi persyaratan *life cycle data* dari **IEEE/EIA 12207.1-1997** [54, 56, 61]:
* **Definisi SQA**: IEEE/EIA 12207 menekankan seluruh aktivitas terencana pada sistem kualitas organisasi untuk memberikan jaminan mutu [58].
* **Independensi**: IEEE Std 730 mengharuskan independensi organisasi untuk *managerial review*, sedangkan IEEE/EIA 12207.0 mengharuskan kebebasan dan wewenang organisasi dari personel yang bertanggung jawab langsung atas pengembangan produk [59].

### 4.2 Elemen Tambahan untuk Kepatuhan Penuh (Tables A.2 & A.3)
Untuk mencapai kepatuhan penuh (*full compliance*) terhadap IEEE/EIA 12207.1-1997, SQAP berbasis IEEE Std 730-1998 **wajib menambahkan informasi berikut** [65, 67, 69, 70]:

| Elemen Persyaratan | Tambahan yang Wajib Ada dalam SQAP | Ref. IEEE Std 730 |
| :--- | :--- | :--- |
| **Status & Tanggal** | Tanggal terbit (*date of issue*) dan status dokumen harus tercantum eksplisit. | Table A.2 (a) [69] |
| **Organisasi Penerbit** | Identifikasi organisasi yang menerbitkan dokumen. | Table A.2 (c) [69] |
| **Pemicu Kebijakan** | Rujukan ke kebijakan internal atau hukum (*macro references*) yang memicu kebutuhan SQAP. | Table A.2 (g) [69] |
| **Jadwal Induk** | Penjadwalan dan hubungan tugas SQA wajib dihubungkan dengan *Master Schedule* proyek. | Table A.2 (i) [69] |
| **Estimasi Sumber Daya** | Estimasi sumber daya (manusia/fasilitas) yang akan digunakan untuk tugas SQA. | Table A.2 (j, k) [69] |
| **Estimasi Biaya SQA** | Biaya aktivitas dan sumber daya SQA wajib dicantumkan atau dirujuk. | Table A.2 (o) [69] |
| **Kebutuhan Keamanan** | Persyaratan infrastruktur keselamatan/keamanan (*safety needs*) wajib dirujuk. | Table A.2 (q) [69] |
| **Prosedur Kontrak** | Prosedur peninjauan dan pengelolaan kontrak utama antara pembeli (*acquirer*) dan pemasok. | Table A.3 (c) [70] |
| **Glosarium & Riwayat** | Glosarium istilah dan prosedur perubahan/riwayat revisi untuk dokumen SQAP itu sendiri. | Table A.2 (s, t) [69] |

---

## 5. Ringkasan Praktis & Checklist Audit SQAP

### Matriks Cepat Audit Kepatuhan Dokumen SQAP

- [ ] **1. Purpose**: Nama produk, penggunaan, dan fase SDLC tercantum jelas [32].
- [ ] **2. Reference Documents**: Seluruh standar dan acuan terdaftar lengkap [33].
- [ ] **3. Management**: Terdapat struktur organisasi dengan **independensi SQA** yang jelas [34].
- [ ] **4. Documentation**: Enam dokumen minimum (SRS, SDD, SVVP, SVVR, User Doc, SCMP) diatur kriteria kelayakannya [36, 37].
- [ ] **5. Standards & Metrics**: Standar pengodean, logika, dokumentasi, serta 5 metrik SQA telah ditetapkan [42, 43].
- [ ] **6. Reviews & Audits**: 10 tinjauan dan audit wajib (SRR, PDR, CDR, SVVPR, Functional, Physical, In-process, Managerial, SCMPR, Post-mortem) terencana [44–48].
- [ ] **7. Test**: Pengujian di luar SVVP terdefinisi [49].
- [ ] **8. Problem Reporting**: Prosedur pelaporan dan penanganan masalah software/proses jelas [49, 50].
- [ ] **9. Tools & Techniques**: Tools khusus SQA dan metode penggunaannya teridentifikasi [50].
- [ ] **10. Code Control**: Kontrol versi dan repositori terdefinisi [50].
- [ ] **11. Media Control**: Perlindungan media fisik dan prosedur *backup/restore* jelas [51].
- [ ] **12. Supplier Control**: Pemasok diwajibkan menerapkan SQAP yang setara [52].
- [ ] **13. Records Retention**: Jenis rekaman SQA, lokasi penyimpanan, dan jangka waktu simpan ditentukan [53].
- [ ] **14. Training**: Kebutuhan pelatihan SQA teridentifikasi [53].
- [ ] **15. Risk Management**: Prosedur analisis dan mitigasi risiko SQA terdefinisi [54].
- [ ] **Persetujuan (Sign-off)**: Disetujui oleh Chief Operating Officer / pimpinan unit organisasi yang bertanggung jawab [32].
