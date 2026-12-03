# KNOWLEDGE BASE: SPESIFIKASI & MANAJEMEN KEAMANAN SISTEM INFORMASI
**Standar Acuan Utama: ISO/IEC 27001:2022**  
*(Information security, cybersecurity and privacy protection — Information security management systems — Requirements)*

---

## 1. PENDAHULUAN & PRINSIP UTAMA KEAMANAN SISTEM

### 1.1 Tujuan dan Ruang Lingkup Standar
ISO/IEC 27001:2022 menetapkan persyaratan baku untuk merancang, mengimplementasikan, memelihara, dan meningkatkan *Information Security Management System* (ISMS) atau Sistem Manajemen Keamanan Informasi (SMKI) secara berkelanjutan dalam konteks organisasi. Standar ini mencakup penilaian (*assessment*) serta penanganan (*treatment*) risiko keamanan informasi yang disesuaikan secara spesifik dengan kebutuhan organisasi.

### 1.2 Triad Keamanan Informasi (CIA Triad)
Tujuan utama ISMS adalah menjaga tiga pilar utama keamanan informasi:
1. **Confidentiality (Kerahasiaan)**: Memastikan informasi hanya dapat diakses oleh pihak yang memiliki hak akses yang sah.
2. **Integrity (Integritas)**: Menjaga keakuratan, keutuhan, dan kelengkapan informasi serta metode pemrosesan dari perubahan atau manipulasi tanpa izin.
3. **Availability (Ketersediaan)**: Memastikan pengguna yang berhak memiliki akses cepat dan andal ke informasi serta aset terkait saat dibutuhkan.

---

## 2. KERANGKA KERJA ISMS (KLAUSUL 4 HINGGA 10 ISO/IEC 27001:2022)

### KLAUSUL 4: KONTEKS ORGANISASI (*CONTEXT OF THE ORGANIZATION*)
* **4.1 Memahami Organisasi dan Konteksnya**: Organisasi wajib mengidentifikasi isu-isu internal dan eksternal (hukum, teknologi, pasar, budaya, sosial) yang relevan dengan tujuannya dan mempengaruhi kemampuan pencapaian hasil ISMS.
* **4.2 Memahami Kebutuhan dan Harapan Pihak Berkepentingan**: Mengidentifikasi pemangku kepentingan (*interested parties*) yang relevan serta persyaratan mereka (termasuk hukum, regulasi, dan kewajiban kontraktual).
* **4.3 Menetapkan Ruang Lingkup ISMS**: Menentukan batasan (*boundaries*) dan keberlakuan ISMS berdasarkan isu konteks, persyaratan pemangku kepentingan, serta antarmuka/ketergantungan dengan pihak eksternal. Ruang lingkup wajib didokumentasikan.
* **4.4 Sistem Manajemen Keamanan Informasi**: Mendirikan, menerapkan, memelihara, dan meningkatkan ISMS secara berkelanjutan beserta proses dan interaksinya.

---

### KLAUSUL 5: KEPEMIMPINAN (*LEADERSHIP*)
* **5.1 Kepemimpinan dan Komitmen**: Manajemen puncak wajib menunjukkan kepemimpinan dengan:
  * Memastikan kebijakan dan sasaran keamanan informasi selaras dengan arah strategis.
  * Mengintegrasikan persyaratan ISMS ke dalam proses bisnis organisasi.
  * Memastikan ketersediaan sumber daya dan mempromosikan perbaikan berkelanjutan.
* **5.2 Kebijakan Keamanan Informasi**: Membentuk kebijakan yang sesuai dengan tujuan organisasi, memuat kerangka sasaran keamanan, komitmen pemenuhan persyaratan, dan komitmen perbaikan berkelanjutan. Kebijakan harus didokumentasikan dan dikomunikasikan.
* **5.3 Peran, Tanggung Jawab, dan Wewenang Organisasi**: Memastikan tanggung jawab dan wewenang untuk peran keamanan informasi dialokasikan dan dikomunikasikan di seluruh organisasi.

---

### KLAUSUL 6: PERENCANAAN & MANAJEMEN RISIKO (*PLANNING*)
* **6.1 Tindakan Menangani Risiko dan Peluang**:
  * **6.1.1 Umum**: Merencanakan tindakan untuk mengatasi risiko/peluang guna memastikan ISMS mencapai hasil, mencegah efek tak diinginkan, dan mencapai perbaikan berkelanjutan.
  * **6.1.2 Penilaian Risiko Keamanan Informasi (*Risk Assessment*)**:
    * Menetapkan kriteria risiko (kriteria penerimaan risiko dan kriteria pelaksanaan asesmen).
    * Mengidentifikasi risiko kehilangan *Confidentiality, Integrity, & Availability* (CIA) serta menentukan *Risk Owner*.
    * Menganalisis potensi dampak (*consequences*) dan peluang kejadian (*likelihood*) yang realistis untuk menentukan tingkat risiko (*level of risk*).
    * Mengevaluasi dan memprioritaskan risiko berdasarkan kriteria yang telah ditetapkan.
  * **6.1.3 Penanganan Risiko Keamanan Informasi (*Risk Treatment*)**:
    * Memilih opsi penanganan risiko yang tepat (*avoid, mitigate, transfer, accept*).
    * Menentukan kontrol yang diperlukan dan membandingkannya dengan **Annex A** untuk memastikan tidak ada kontrol yang terlewat.
    * Menyusun **Statement of Applicability (SoA)** yang memuat: kontrol yang dipilih, justifikasi inklusi, status implementasi, serta justifikasi eksklusi kontrol Annex A.
    * Merumuskan *Risk Treatment Plan* dan memperoleh persetujuan *Risk Owner* atas rencana serta risiko residual (*residual risk*).
* **6.2 Sasaran Keamanan Informasi dan Perencanaan Pencapaian**: Sasaran harus terukur, konsisten dengan kebijakan, dipantau, dikomunikasikan, dan didokumentasikan secara rinci (*apa yang dilakukan, sumber daya, penanggung jawab, tenggat waktu, dan metode evaluasi*).
* **6.3 Perencanaan Perubahan**: Perubahan pada ISMS wajib dilaksanakan secara terencana.

---

### KLAUSUL 7: DUKUNGAN (*SUPPORT*)
* **7.1 Sumber Daya**: Menyediakan sumber daya yang dibutuhkan untuk membangun, menerapkan, memelihara, dan meningkatkan ISMS.
* **7.2 Kompetensi**: Memastikan personel memiliki kompetensi berdasarkan pendidikan, pelatihan, atau pengalaman yang sesuai, serta menyimpan bukti dokumentasi kompetensi.
* **7.3 Kesadaran (*Awareness*)**: Personel wajib menyadari kebijakan keamanan, kontribusi mereka terhadap efektivitas ISMS, dan implikasi ketidakpatuhan.
* **7.4 Komunikasi**: Menentukan kebutuhan komunikasi internal dan eksternal (*apa, kapan, dengan siapa, dan bagaimana berkomunikasi*).
* **7.5 Informasi Terdokumentasi**:
  * **7.5.1 General**: Memuat dokumentasi wajib standar dan dokumentasi internal yang diperlukan.
  * **7.5.2 Membuat dan Memperbarui**: Memastikan identifikasi, format, media, serta peninjauan dan persetujuan yang tepat.
  * **7.5.3 Pengendalian Informasi Terdokumentasi**: Mengendalikan ketersediaan, perlindungan (kerahasian/integritas), distribusi, penyimpanan, kontrol versi, retensi, dan pemusnahan.

---

### KLAUSUL 8: OPERASIONAL (*OPERATION*)
* **8.1 Perencanaan dan Pengendalian Operasional**: Memproses dan mengendalikan kriteria operasional, perubahan terencana, konsekuensi perubahan tak terduga, serta mengendalikan proses yang diserahdayakan (*outsourced processes*).
* **8.2 Penilaian Risiko Keamanan Informasi**: Melaksanakan *Risk Assessment* pada interval terencana atau saat terjadi perubahan signifikan.
* **8.3 Penanganan Risiko Keamanan Informasi**: Mengimplementasikan *Risk Treatment Plan* dan menyimpan bukti hasilnya.

---

### KLAUSUL 9: EVALUASI KINERJA (*PERFORMANCE EVALUATION*)
* **9.1 Pemantauan, Pengukuran, Analisis, dan Evaluasi**: Menentukan item yang dipantau/diukur, metode teruji/reprodusibel, jadwal pemantauan, serta penanggung jawab evaluasi kinerja.
* **9.2 Audit Internal**: Melaksanakan audit internal terencana untuk memastikan kesesuaian terhadap persyaratan organisasi dan standar ISO 27001, serta efektivitas implementasi.
* **9.3 Tinjauan Manajemen (*Management Review*)**: Evaluasi berkala oleh manajemen puncak terhadap masukan audit, hasil pengukuran, status risiko, umpan balik pemangku kepentingan, dan peluang perbaikan.

---

### KLAUSUL 10: PERBAIKAN (*IMPROVEMENT*)
* **10.1 Perbaikan Berkelanjutan**: Meningkatkan kesesuaian, kecukupan, dan efektivitas ISMS secara terus-menerus.
* **10.2 Ketidaksesuaian dan Tindakan Korektif**: Merespons ketidaksesuaian, mengambil tindakan pengendalian/koreksi, menganalisis akar penyebab (*root cause*), menerapkan koreksi, dan meninjau efektivitasnya.

---

## 3. KATALOG KONTROL KEAMANAN INFORMASI (ANNEX A ISO/IEC 27001:2022)

Annex A memuat **93 Kontrol Keamanan Informasi** yang dikelompokkan ke dalam **4 Kategori Utama**:

```
                  +-----------------------------------+
                  |  ANNEX A ISO/IEC 27001:2022 (93)  |
                  +-----------------------------------+
                                    |
     +-----------------+------------+------------+-----------------+
     |                 |                         |                 |
[Organizational]   [People Controls]     [Physical Controls]   [Technological]
  (37 Kontrol)        (8 Kontrol)           (14 Kontrol)        (34 Kontrol)
```

---

### A.5 ORGANIZATIONAL CONTROLS (37 KONTROL)

| No | Kontrol | Deskripsi / Persyaratan Ringkas |
|---|---|---|
| **5.1** | Policies for information security | Kebijakan keamanan informasi dan kebijakan spesifik topik disetujui manajemen, dikomunikasikan, dan ditinjau berkala. |
| **5.2** | Information security roles and responsibilities | Alokasi dan definisi peran serta tanggung jawab keamanan informasi sesuai kebutuhan organisasi. |
| **5.3** | Segregation of duties | Pemisahan tugas dan pemisahan area tanggung jawab yang berpotensi konflik untuk mencegah kecurangan/kesalahan. |
| **5.4** | Management responsibilities | Manajemen wajib mewajibkan seluruh personel menerapkan keamanan informasi sesuai kebijakan. |
| **5.5** | Contact with authorities | Membina dan memelihara hubungan komunikasi dengan otoritas penegak hukum / regulasi terkait. |
| **5.6** | Contact with special interest groups | Membina hubungan dengan forum spesialis keamanan, grup minat khusus, dan asosiasi profesional. |
| **5.7** | Threat intelligence | Pengumpulan dan analisis informasi ancaman keamanan untuk menghasilkan *threat intelligence*. |
| **5.8** | Information security in project management | Integrasi persyaratan keamanan informasi ke dalam tata kelola manajemen proyek. |
| **5.9** | Inventory of information and associated assets | Inventarisasi aset informasi dan aset terkait lainnya lengkap dengan identifikasi *asset owner*. |
| **5.10** | Acceptable use of information and assets | Aturan penggunaan yang dapat diterima (*acceptable use*) dan prosedur penanganan aset. |
| **5.11** | Return of assets | Pengembalian seluruh aset organisasi saat pergantian atau pemutusan hubungan kerja/kontrak. |
| **5.12** | Classification of information | Klasifikasi informasi berdasarkan kebutuhan kerahasiaan, integritas, ketersediaan, dan regulasi. |
| **5.13** | Labelling of information | Penerapan prosedur pelabelan informasi sesuai skema klasifikasi yang diadopsi. |
| **5.14** | Information transfer | Aturan, prosedur, dan perjanjian transfer informasi untuk seluruh fasilitas transfer internal/eksternal. |
| **5.15** | Access control | Aturan kontrol akses fisik dan logis berbasis kebutuhan bisnis dan keamanan informasi. |
| **5.16** | Identity management | Pengelolaan seluruh siklus hidup identitas pengguna (*identity lifecycle*). |
| **5.17** | Authentication information | Alokasi dan pengelolaan informasi autentikasi (password/token/kunci) secara aman. |
| **5.18** | Access rights | Penjatahan, peninjauan berkala, modifikasi, dan pencabutan hak akses sesuai kebijakan. |
| **5.19** | Security in supplier relationships | Pengelolaan risiko keamanan informasi yang terkait penggunaan produk atau layanan pemasok/vendor. |
| **5.20** | Addressing security within supplier agreements | Penetapan dan penyepakatan persyaratan keamanan informasi dalam dokumen perjanjian/kontrak pemasok. |
| **5.21** | Managing ICT supply chain security | Pengelolaan risiko keamanan pada rantai pasok produk dan layanan Teknologi Informasi dan Komunikasi (TIK). |
| **5.22** | Monitoring & change management of supplier services | Pemantauan, peninjauan, evaluasi, dan pengelolaan perubahan pada layanan pemasok secara rutin. |
| **5.23** | Information security for cloud services | Proses akuisisi, penggunaan, pengelolaan, dan strategi keluar (*exit strategy*) dari layanan awan (*cloud*). |
| **5.24** | Incident management planning and preparation | Perencanaan dan persiapan manajemen insiden dengan menetapkan proses, peran, dan tanggung jawab. |
| **5.25** | Assessment and decision on security events | Penilaian kejadian keamanan (*events*) untuk memutuskan kategori insiden keamanan informasi. |
| **5.26** | Response to information security incidents | Respon terhadap insiden keamanan informasi sesuai dengan prosedur terdokumentasi. |
| **5.27** | Learning from information security incidents | Pembelajaran dari insiden untuk memperkuat dan meningkatkan efektivitas kontrol keamanan. |
| **5.28** | Collection of evidence | Identifikasi, pengumpulan, akuisisi, dan preservasi bukti digital terkait kejadian/insiden keamanan. |
| **5.29** | Security during disruption | Perencanaan pemeliharaan tingkat keamanan informasi pada kondisi gangguan/krisis. |
| **5.30** | ICT readiness for business continuity | Perencanaan, penerapan, pengujian kesiapan TIK untuk mendukung keberlangsungan bisnis (*Business Continuity*). |
| **5.31** | Legal, statutory, regulatory & contractual requirements | Identifikasi dan pemenuhan seluruh persyaratan hukum, undang-undang, regulasi, dan kontrak. |
| **5.32** | Intellectual property rights | Penerapan prosedur tepat untuk melindungi Hak Atas Kekayaan Intelektual (HAKI/IPR). |
| **5.33** | Protection of records | Perlindungan rekaman/catatan dari kehilangan, pemusnahan, pemalsuan, dan akses tanpa izin. |
| **5.34** | Privacy and protection of PII | Perlindungan *Personally Identifiable Information* (PII) dan privasi sesuai hukum/regulasi yang berlaku. |
| **5.35** | Independent review of information security | Peninjauan independen terhadap pendekatan dan implementasi keamanan informasi secara berkala. |
| **5.36** | Compliance with policies and standards | Peninjauan kepatuhan rutin terhadap kebijakan, aturan, dan standar keamanan organisasi. |
| **5.37** | Documented operating procedures | Dokumentasi prosedur operasional untuk fasilitas pemrosesan informasi yang tersedia bagi personel. |

---

### A.6 PEOPLE CONTROLS (8 KONTROL)

| No | Kontrol | Deskripsi / Persyaratan Ringkas |
|---|---|---|
| **6.1** | Screening | Pemeriksaan latar belakang (*background check*) calon personel sebelum bergabung dan secara berkala. |
| **6.2** | Terms and conditions of employment | Perjanjian kerja menyatakan tanggung jawab personel dan organisasi terkait keamanan informasi. |
| **6.3** | Awareness, education and training | Pelatihan kesadaran, edukasi, dan pembaruan kebijakan keamanan berkala bagi seluruh personel. |
| **6.4** | Disciplinary process | Proses disiplin formal untuk mengambil tindakan terhadap pelanggar kebijakan keamanan. |
| **6.5** | Responsibilities after termination | Definisi dan penegakan tanggung jawab keamanan yang tetap berlaku setelah pemutusan/perubahan kerja. |
| **6.6** | Confidentiality / non-disclosure agreements | Perjanjian kerahasiaan (NDA) diidentifikasi, didokumentasikan, ditinjau, dan ditandatangani personel. |
| **6.7** | Remote working | Penerapan langkah keamanan saat personel bekerja jarak jauh (*work from home/remote*). |
| **6.8** | Security event reporting | Penyediaan mekanisme pelaporan kejadian keamanan yang teramati atau dicurigai secara tepat waktu. |

---

### A.7 PHYSICAL CONTROLS (14 KONTROL)

| No | Kontrol | Deskripsi / Persyaratan Ringkas |
|---|---|---|
| **7.1** | Physical security perimeters | Definisi perimeter keamanan fisik untuk melindungi area yang berisi informasi dan aset terkait. |
| **7.2** | Physical entry | Perlindungan area aman (*secure areas*) dengan kontrol masuk dan titik akses yang terautentikasi. |
| **7.3** | Securing offices, rooms and facilities | Desain dan penerapan keamanan fisik untuk kantor, ruangan, dan fasilitas operasional. |
| **7.4** | Physical security monitoring | Pemantauan area fisik secara terus-menerus terhadap akses tanpa izin (misal: CCTV, sensor). |
| **7.5** | Protecting against physical & environmental threats | Perlindungan dari ancaman fisik/lingkungan (bencana alam, kebakaran, banjir, sabotase). |
| **7.6** | Working in secure areas | Desain dan penerapan aturan/prosedur kerja di dalam area aman. |
| **7.7** | Clear desk and clear screen | Aturan meja bersih (*clear desk*) dan layar bersih (*clear screen*) yang ditegakkan secara ketat. |
| **7.8** | Equipment siting and protection | Penempatan peralatan di lokasi yang aman dan terlindungi dari potensi gangguan/akses liar. |
| **7.9** | Security of assets off-premises | Perlindungan aset organisasi yang berada di luar lokasi (*off-site/remotely used*). |
| **7.10** | Storage media | Pengelolaan media penyimpanan sepanjang siklus hidup (akuisisi, penggunaan, transportasi, pemusnahan). |
| **7.11** | Supporting utilities | Perlindungan fasilitas pemrosesan data dari kegagalan daya (UPS/Generator) dan utilitas pendukung. |
| **7.12** | Cabling security | Perlindungan kabel daya dan komunikasi data dari penyadapan, interferensi, atau kerusakan. |
| **7.13** | Equipment maintenance | Pemeliharaan peralatan secara tepat untuk menjamin ketersediaan, integritas, dan kerahasiaan. |
| **7.14** | Secure disposal or re-use of equipment | Verifikasi sanitasi data/penghapusan permanen sebelum pemusnahan atau penggunaan kembali peralatan. |

---

### A.8 TECHNOLOGICAL CONTROLS (34 KONTROL)

| No | Kontrol | Deskripsi / Persyaratan Ringkas |
|---|---|---|
| **8.1** | User end point devices | Perlindungan informasi pada perangkat titik akhir pengguna (*laptop, mobile, desktop*). |
| **8.2** | Privileged access rights | Pembatasan dan pengelolaan hak akses dengan hak istimewa (*privileged/administrator access*). |
| **8.3** | Information access restriction | Pembatasan akses ke informasi dan aset sesuai kebijakan kontrol akses spesifik topik. |
| **8.4** | Access to source code | Pengelolaan hak akses baca/tulis ke kode sumber (*source code*), alat pengembang, dan pustaka software. |
| **8.5** | Secure authentication | Implementasi teknologi autentikasi aman (MFA/Strong Auth) berbasis kebijakan kontrol akses. |
| **8.6** | Capacity management | Pemantauan dan penyesuaian penggunaan sumber daya sesuai kebutuhan kapasitas saat ini dan mendatang. |
| **8.7** | Protection against malware | Perlindungan terhadap *malware* didukung oleh kesadaran pengguna dan pembaruan *signature*. |
| **8.8** | Management of technical vulnerabilities | Perolehan informasi kerentanan teknis, evaluasi paparan, dan tindakan mitigasi/patching. |
| **8.9** | Configuration management | Penetapan, dokumentasi, penerapan, pemantauan, dan peninjauan konfigurasi keamanan (*baseline config*). |
| **8.10** | Information deletion | Penghapusan informasi yang tersimpan di sistem/media saat sudah tidak diperlukan lagi. |
| **8.11** | Data masking | Penerapan sanitasi/penyamaran data (*masking/pseudonymization/anonymization*) sesuai aturan bisnis. |
| **8.12** | Data leakage prevention | Penerapan tindakan *Data Leakage Prevention* (DLP) pada sistem, jaringan, dan perangkat pengirim data. |
| **8.13** | Information backup | Pengelolaan dan pengujian berkala salinan cadangan (*backup*) data, perangkat lunak, dan sistem. |
| **8.14** | Redundancy of processing facilities | Penerapan redundansi fasilitas pemrosesan data untuk memenuhi persyaratan ketersediaan (*High Availability*). |
| **8.15** | Logging | Pembuatan, penyimpanan, perlindungan, dan analisis log aktivitas, eksepsi, serta kesalahan sistem. |
| **8.16** | Monitoring activities | Pemantauan jaringan, sistem, dan aplikasi terhadap perilaku anomali serta evaluasi insiden. |
| **8.17** | Clock synchronization | Sinkronisasi jam seluruh sistem pemrosesan informasi ke sumber waktu terverifikasi (NTP). |
| **8.18** | Use of privileged utility programs | Pembatasan ketat penggunaan program utilitas yang berpotensi melompati (*override*) kontrol sistem. |
| **8.19** | Installation of software on operational systems | Prosedur pengelolaan aman penginstalan perangkat lunak pada sistem operasional/produksi. |
| **8.20** | Networks security | Pengamanan, pengawasan, dan pengendalian jaringan komputer serta perangkat jaringan. |
| **8.21** | Security of network services | Identifikasi, penerapan, dan pemantauan mekanisme keamanan dan *service level* layanan jaringan. |
| **8.22** | Segregation of networks | Pemisahan (*segmentation/VLAN*) kelompok layanan informasi, pengguna, dan sistem di jaringan. |
| **8.23** | Web filtering | Pengelolaan akses ke situs web eksternal untuk mengurangi paparan konten berbahaya (*malicious content*). |
| **8.24** | Use of cryptography | Penggunaan enkripsi dan pengelolaan kunci kriptografi (*cryptographic key management*) yang efektif. |
| **8.25** | Secure development life cycle | Penetapan dan penerapan aturan pengembangan perangkat lunak dan sistem yang aman (Secure SDLC). |
| **8.26** | Application security requirements | Identifikasi, spesifikasi, dan persetujuan persyaratan keamanan saat pengadaan/pengembangan aplikasi. |
| **8.27** | Secure architecture and engineering principles | Prinsip rekayasa sistem aman didokumentasikan, dipelihara, dan diterapkan pada pengembangan sistem. |
| **8.28** | Secure coding | Penerapan prinsip koding aman (*Secure Coding Standards - OWASP/SANS*) dalam pengkodean. |
| **8.29** | Security testing in development | Penerapan pengujian keamanan (SAST, DAST, PenTest) dalam siklus hidup pengembangan. |
| **8.30** | Outsourced development | Pengarahan, pemantauan, dan peninjauan kegiatan pengembangan sistem yang diserahdayakan (*outsourced*). |
| **8.31** | Separation of dev, test and prod environments | Pemisahan dan pengamanan lingkungan pengembangan, pengujian (*staging*), dan produksi (*production*). |
| **8.32** | Change management | Penerapan prosedur *Change Management* untuk setiap perubahan fasilitas dan sistem informasi. |
| **8.33** | Test information | Pemilihan, perlindungan, dan pengelolaan data pengujian (*test data*) agar tidak memaparkan data sensitif. |
| **8.34** | Protection during audit testing | Perencanaan dan penyepakatan pengujian audit operasional untuk meminimalkan gangguan pada sistem. |

---

## 4. INTEGRASI KEAMANAN DALAM REKAYASA SPESIFIKASI SISTEM (SyRS & SRS)

Untuk mengintegrasikan standar keamanan ISO/IEC 27001 ke dalam dokumen **SyRS (IEEE 1233)** dan **SRS (IEEE 830)**, kebutuhan keamanan harus diturunkan ke dalam bentuk persyaratan fungsional dan non-fungsional:

```
[ISO/IEC 27001 ISMS & Annex A Controls]
                 |
                 v
[System Requirements Specification (SyRS - IEEE 1233)]
  - System Security Boundaries & Physical/Logical Constraints
  - Asset Protection & Risk Allocation
                 |
                 v
[Software Requirements Specification (SRS - IEEE 830)]
  - Non-Functional Security Requirements (Authentication, Encryption, Audit Logs)
  - Functional Security Controls (Role-Based Access Control, Input Validation)
                 |
                 v
[Secure Architecture, Secure Coding (A.8.25 - A.8.28) & Security Testing (A.8.29)]
```

### 4.1 Pemetaan Kebutuhan Keamanan Non-Fungsional dalam SRS
* **Autentikasi & Otorisasi**: Persyaratan MFA (*Multi-Factor Authentication*), kebijakan pembekuan akun (*account lockout*), dan RBAC (*Role-Based Access Control*).
* **Kriptografi & Perlindungan Data**: Enkripsi data dalam transit (*Data in Transit - TLS 1.3*) dan enkripsi data tersimpan (*Data at Rest - AES-256*).
* **Auditability & Traceability**: Persyaratan registrasi log (*non-repudiation*) yang mencatat aktivitas login, transaksi keuangan, modifikasi data sensitif, dan kegagalan autentikasi.
* **Resiliensi & Ketersediaan**: Persyaratan RTO (*Recovery Time Objective*) dan RPO (*Recovery Point Objective*) serta batas maksimum beban kerja (*capacity limit*).

---

## 5. MATRIKS AUDIT KEPATUHAN KEAMANAN SISTEM (CHECKLIST)

Gunakan matriks ini untuk memastikan tidak ada domain keamanan yang terlewat dalam proyek pengembangan sistem:

| Domain Audit ISO 27001 | Item Pemeriksaan Utama | Status (Pass/Fail/N/A) | Catatan & Bukti Informasi |
|---|---|---|---|
| **Konteks & Ruang Lingkup** | Apakah batasan ISMS dan dokumen SoA (*Statement of Applicability*) telah disetujui? | [ ] | |
| **Asesmen Risiko** | Apakah *Risk Assessment* dan *Risk Treatment Plan* didokumentasikan dan disetujui *Risk Owner*? | [ ] | |
| **Kontrol Organisasi** | Apakah pemisahan tugas (*Segregation of Duties*) & kebijakan transfer informasi telah diterapkan? | [ ] | |
| **Kontrol Personel** | Apakah *background check* dan NDA telah ditandatangani sebelum hak akses diberikan? | [ ] | |
| **Kontrol Fisik** | Apakah area server/data center terlindungi oleh entry control & continuous monitoring (CCTV)? | [ ] | |
| **Kontrol Teknologi (Akses)** | Apakah prinsip *Least Privilege* dan MFA diterapkan untuk akun berhak istimewa (*privileged access*)? | [ ] | |
| **Kontrol Teknologi (Pengembangan)**| Apakah lingkungan Dev, Test, dan Prod terpisah secara fisik/logis (A.8.31)? | [ ] | |
| **Kontrol Teknologi (Koding)** | Apakah *Secure Coding Standards* dan pengujian keamanan (SAST/DAST/PenTest) dilaksanakan? | [ ] | |
| **Manajemen Insiden** | Apakah prosedur pelaporan dan respons insiden keamanan (A.5.24 - A.5.28) diuji secara berkala? | [ ] | |
| **Keberlanjutan TIK** | Apakah rencana *backup* (A.8.13) dan pemulihan bencana TIK (A.5.30) diuji serta diverifikasi keberhasilannya? | [ ] | |

---
*Knowledge Base ini disusun sebagai acuan teknis dan manajerial dalam mengimplementasikan persyaratan keamanan sistem berbasis ISO/IEC 27001:2022.*
