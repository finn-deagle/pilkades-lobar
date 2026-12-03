# TEMPLAT PRAKTIS RISK TREATMENT PLAN (RTP) & STATEMENT OF APPLICABILITY (SoA)
**Standar Acuan**: ISO/IEC 27001:2022 (Klausul 6.1.3 & Annex A)  
**Status Dokumen**: Templat Operasional Keamanan Informasi  
**Kerahasiaan**: Internal / Restricted  

---

## DOKUMEN 1: RISK TREATMENT PLAN (RTP)
*(Rencana Penanganan Risiko Keamanan Informasi - ISO/IEC 27001:2022 Subklausul 6.1.3)*

### 1.1 Lembar Persetujuan & Tata Kelola Dokumen
**Informasi Dokumen**
* **Nama Organisasi / Proyek**: `[Nama Perusahaan / Nama Sistem]`
* **Ruang Lingkup ISMS**: `[Sistem Utama / Data Center / Divisi TIK]`
* **Nomor Dokumen**: `RTP-ISMS-[YYYY]-[001]`
* **Versi Dokumen**: `1.0`
* **Tanggal Berlaku**: `[Tanggal/Bulan/Tahun]`

**Riwayat Revisi Dokumen**
| Versi | Tanggal | Bagian yang Diubah | Alasan Perubahan | Disusun Oleh | Disetujui Oleh |
| :---: | :---: | :--- | :--- | :--- | :--- |
| 1.0 | DD/MM/YYYY | Dokumen Awal | Penetapan RTP Awal Tahun | `[Nama/Jabatan]` | `[Nama/Jabatan]` |

**Lembar Pengesahan & Persetujuan Risk Owner (ISO 27001 Subklausul 6.1.3 f)**
*Dengan menandatangani dokumen ini, Risk Owner dan Manajemen Puncak menyetujui Rencana Penanganan Risiko (RTP) serta menerima Risiko Residual (Residual Risk) yang teridentifikasi.*

| Peran | Nama | Jabatan | Tanda Tangan | Tanggal |
| :--- | :--- | :--- | :---: | :---: |
| **Chief Information Security Officer (CISO)** | `[Nama]` | CISO / Kepala Keamanan | `___________` | DD/MM/YYYY |
| **Chief Technology Officer (CTO)** | `[Nama]` | Risk Owner Utama TIK | `___________` | DD/MM/YYYY |
| **Direktur Utama / CEO** | `[Nama]` | Manajemen Puncak | `___________` | DD/MM/YYYY |

---

### 1.2 Metodologi & Kriteria Penanganan Risiko
Penanganan risiko dilakukan berdasarkan hasil Asesmen Risiko Keamanan Informasi (*Risk Assessment*).

#### A. Matriks Tingkat Risiko (Risk Matrix)
Tingkat Risiko dihitung berdasarkan rumus:  
$$	ext{Nilai Risiko (Risk Score)} = 	ext{Dampak (Impact)} 	imes 	ext{Kemungkinan (Likelihood)}$$

* **Skala Dampak (Impact)**: 1 (Sangat Rendah) s/d 5 (Sangat Tinggi / Katastropik)
* **Skala Kemungkinan (Likelihood)**: 1 (Sangat Jarang) s/d 5 (Hampir Pasti Terjadi)

| Nilai Risiko (Score) | Tingkat Risiko | Kriteria Tindakan & Batas Waktu Respon |
| :---: | :---: | :--- |
| **15 – 25** | **EXTREME (Sangat Tinggi)** | Penanganan darurat wajib dilaksanakan segera (**Maksimal 7 hari**). Wajib persetujuan CEO. |
| **10 – 14** | **HIGH (Tinggi)** | Penanganan prioritas tinggi (**Maksimal 30 hari**). Dimonitor bulanan oleh CISO. |
| **5 – 9** | **MEDIUM (Sedang)** | Penanganan standar (**Maksimal 90 hari**). Dimonitor triwulanan. |
| **1 – 4** | **LOW (Rendah)** | Risiko dapat diterima (*Risk Acceptance*). Dimonitor tahunan. |

#### B. 4 Opsi Penanganan Risiko (Risk Treatment Options)
1. **Mitigasi / Modifikasi (Mitigate/Modify)**: Menerapkan kontrol keamanan teknis/organisasional untuk mengurangi Dampak atau Kemungkinan.
2. **Penghindaran (Avoidance)**: Menghentikan proses bisnis atau menghilangkan aset/aktivitas yang menimbulkan risiko.
3. **Pengalihan / Pembagian (Transfer/Share)**: Mengalihkan risiko ke pihak ketiga (misal: asuransi siber, penyedia layanan *managed security service*).
4. **Penerimaan (Acceptance)**: Menerima risiko jika nilai risiko berada di bawah *Risk Tolerance Threshold* (Score ≤ 4).

---

### 1.3 Matriks Register Rencana Penanganan Risiko (RTP Register)

| ID Risiko | ID Aset | Deskripsi Ancaman & Kerentanan (Loss of C/I/A) | Risk Score Awal | Opsi Penanganan | Kontrol ISO 27001:2022 Terkait | Tindakan Penanganan Spesifik (Action Plan) | Risk Owner & Pelaksana | Target Selesai | Sumber Daya & Anggaran | Risk Score Residual | Status Persetujuan Risk Owner |
| :---: | :---: | :--- | :---: | :---: | :---: | :--- | :--- | :---: | :--- | :---: | :---: |
| **R-01** | `AST-SVR-01` | Akses ilegal ke server basis data akibat otentikasi lemah *(Confidentiality & Integrity)* | **20 (Extreme)** | Mitigasi | A.5.17, A.8.5, A.8.24 | Menerapkan Multi-Factor Authentication (MFA) dan enkripsi AES-256 pada database | Risk Owner: CTO<br>Pelaksana: Security Eng. | 15/12/2026 | Rp 50.000.000 (Lisensi MFA & HSM) | **4 (Low)** | **Disetujui** |
| **R-02** | `AST-NET-03` | *DDoS Attack* yang menyebabkan *downtime* layanan portal pelanggan *(Availability)* | **16 (Extreme)** | Pengalihan & Mitigasi | A.5.23, A.5.30, A.8.20 | Mengaktifkan layanan Anti-DDoS berbasis Cloud (Cloudflare Enterprise) | Risk Owner: VP Infra<br>Pelaksana: Network Lead | 30/11/2026 | Rp 120.000.000 / tahun | **3 (Low)** | **Disetujui** |
| **R-03** | `AST-DEV-05` | Kebocoran *source code* akibat *hardcoded credentials* pada repositori *(Confidentiality)* | **12 (High)** | Mitigasi | A.8.4, A.8.12, A.8.28 | Mengimplementasikan pemindaian Git-Secrets/SAST otomatis pada pipeline CI/CD | Risk Owner: Head of Dev<br>Pelaksana: DevOps Lead | 20/01/2027 | Rp 15.000.000 | **2 (Low)** | **Disetujui** |
| **R-04** | `AST-HR-02` | Kerugian akibat *phishing attack* terhadap staf operasional *(Confidentiality & Integrity)* | **10 (High)** | Mitigasi | A.6.3 | Menyediakan program simulasi *phishing* bulanan dan edukasi keamanan wajib | Risk Owner: HR Director<br>Pelaksana: CISO Team | 10/02/2027 | Rp 25.000.000 | **3 (Low)** | **Disetujui** |
| **R-05** | `AST-FAC-01` | Kerusakan perangkat keras akibat korsleting listrik di ruang server *(Availability)* | **8 (Medium)** | Mitigasi | A.7.11, A.7.13 | Pemasangan Dual-UPS terintergrasi dan pengujian pemeliharaan berkala | Risk Owner: Facility Lead<br>Pelaksana: IT Ops | 28/02/2027 | Rp 40.000.000 | **2 (Low)** | **Disetujui** |

---

### 1.4 Pemantauan & Evaluasi Efektivitas RTP
1. **Peninjauan Berkala**: Kemajuan pelaksanaan tindakan penanganan risiko ditinjau setiap **1 bulan sekali** oleh Tim ISMS dan dilaporkan dalam rapat Manajemen Tinjauan (*Management Review* - Klausul 9.3).
2. **Kriteria Keberhasilan (KPI)**:
   * 100% rencana tindakan mitigasi risiko *Extreme* dan *High* diselesaikan sesuai target waktu.
   * Tidak ada risiko residual yang melebihi ambang batas *Risk Acceptance Threshold* (Score > 4).

---

## DOKUMEN 2: STATEMENT OF APPLICABILITY (SoA)
*(Pernyataan Keterapapan Kontrol Keamanan Informasi - ISO/IEC 27001:2022 Subklausul 6.1.3 d)*

### 2.1 Lembar Pengesahan SoA
**Informasi SoA**
* **Nomor Dokumen**: `SOA-ISMS-[YYYY]-[001]`
* **Versi Dokumen**: `2.0 (ISO/IEC 27001:2022 Edition)`
* **Tanggal Efektif**: `[Tanggal/Bulan/Tahun]`

**Persetujuan Manajemen Puncak**  
Dokumen SoA ini mencakup seluruh 93 Kontrol Keamanan Informasi dalam Annex A ISO/IEC 27001:2022. Keputusan penerapan (*applicability*) atau pengecualian (*exclusion*) telah disetujui oleh Manajemen Puncak.

| Nama | Jabatan | Tanda Tangan | Tanggal |
| :--- | :--- | :---: | :---: |
| `[Nama CISO]` | Chief Information Security Officer | `___________` | DD/MM/YYYY |
| `[Nama CEO]` | Chief Executive Officer / Direktur Utama | `___________` | DD/MM/YYYY |

---

### 2.2 Aturan Penyusunan SoA (Elemen Wajib ISO 27001 Subklausul 6.1.3 d)
Setiap kontrol dalam SoA wajib memuat 4 informasi dasar:
1. **Status Keterapapan (Applicable: Ya / Tidak)**: Apakah kontrol relevan untuk ruang lingkup ISMS.
2. **Justifikasi Penerapan (Justification for Inclusion)**: Alasan jika *Applicable* (misal: Hasil RTP, Hukum/Regulasi, Persyaratan Kontrak).
3. **Status Implementasi**: `Sudah Diimplementasikan`, `Sedang Berjalan`, atau `Direncanakan`.
4. **Justifikasi Pengecualian (Justification for Exclusion)**: Alasan teknis/bisnis yang sah jika *Tidak Applicable* (misal: Organisasi tidak memiliki ruang server fisik sendiri karena 100% cloud).

---

### 2.3 Matriks Komprehensif Statement of Applicability (SoA ISO/IEC 27001:2022 - 93 Kontrol)

#### DOMAIN 1: ORGANIZATIONAL CONTROLS (37 Kontrol: A.5.1 s/d A.5.37)

| No. Kontrol | Nama Kontrol Keamanan (Annex A ISO 27001:2022) | Relevan (Ya/Tidak) | Justifikasi Penerapan (Inclusion) / Pengecualian (Exclusion) | Status Implementasi | Dokumen Kebijakan / Bukti Terkait |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **A.5.1** | Policies for information security | **Ya** | Persyaratan wajib ISMS untuk arah tata kelola keamanan. | Sudah Diimplementasikan | Kebijakan Keamanan Informasi v1.0 |
| **A.5.2** | Information security roles and responsibilities | **Ya** | Memastikan kejelasan struktur wewenang dan tugas keamanan. | Sudah Diimplementasikan | Struktur Organisasi & SK CISO/Tim |
| **A.5.3** | Segregation of duties | **Ya** | Mencegah penyalahgunaan wewenang dan konflik kepentingan. | Sudah Diimplementasikan | Matriks Segregation of Duties (SoD) |
| **A.5.4** | Management responsibilities | **Ya** | Memastikan dukungan aktif manajerial pada kebijakan keamanan. | Sudah Diimplementasikan | Pakta Integritas Manajerial |
| **A.5.5** | Contact with authorities | **Ya** | Memenuhi syarat komunikasi insiden ke regulator/BSSN/Kepolisian. | Sudah Diimplementasikan | Prosedur Kontak Otoritas Eksternal |
| **A.5.6** | Contact with special interest groups | **Ya** | Pembaruan pengetahuan ancaman dari forum keamanan (misal: CSIRT). | Sudah Diimplementasikan | Keanggotaan Forum Keamanan Siber |
| **A.5.7** | Threat intelligence | **Ya** | Menganalisis data ancaman siber untuk mitigasi proaktif. | Sedang Berjalan | Feed Threat Intelligence & Advisory |
| **A.5.8** | Information security in project management | **Ya** | Memastikan keamanan terintegrasi sejak awal proyek TIK. | Sudah Diimplementasikan | SOP Project Management Life Cycle |
| **A.5.9** | Inventory of information and other associated assets | **Ya** | Inventarisasi aset untuk identifikasi kepemilikan dan risiko. | Sudah Diimplementasikan | Dokumen Register Aset TIK |
| **A.5.10** | Acceptable use of information and other associated assets | **Ya** | Menetapakan aturan penggunaan aset oleh karyawan. | Sudah Diimplementasikan | Pedoman Acceptable Use Policy (AUP) |
| **A.5.11** | Return of assets | **Ya** | Pengembalian aset organisasi saat karyawan berhenti/pindah. | Sudah Diimplementasikan | Checklist Offboarding Karyawan |
| **A.5.12** | Classification of information | **Ya** | Pengkategorian data (Sangat Rahasia, Rahasia, Internal, Publik). | Sudah Diimplementasikan | Panduan Klasifikasi Informasi |
| **A.5.13** | Labelling of information | **Ya** | Pelabelan fisik dan digital pada dokumen berklasifikasi. | Sudah Diimplementasikan | SOP Pelabelan Informasi & Data |
| **A.5.14** | Information transfer | **Ya** | Pengamanan saat pengiriman data internal/eksternal. | Sudah Diimplementasikan | Kebijakan Transfer Data & Enkripsi |
| **A.5.15** | Access control | **Ya** | Membatasi akses logis/fisik sesuai asas *Need-to-Know*. | Sudah Diimplementasikan | Kebijakan Access Control |
| **A.5.16** | Identity management | **Ya** | Pengelolaan siklus hidup akun pengguna (Create, Update, Revoke). | Sudah Diimplementasikan | SOP Identity & Access Management |
| **A.5.17** | Authentication information | **Ya** | Pengaturan password kuat dan kredensial otentikasi. | Sudah Diimplementasikan | Standar Manajemen Kredensial & MFA |
| **A.5.18** | Access rights | **Ya** | Peninjauan berkala hak akses pengguna *(User Access Review)*. | Sudah Diimplementasikan | Laporan Audit Hak Akses Triwulanan |
| **A.5.19** | Information security in supplier relationships | **Ya** | Mitigasi risiko keamanan pada kerja sama dengan vendor/pemasok. | Sudah Diimplementasikan | Kebijakan Keamanan Pemasok |
| **A.5.20** | Addressing information security within supplier agreements | **Ya** | Pemasukan klausul keamanan & SLA pada kontrak vendor. | Sudah Diimplementasikan | Template Kontrak & NDA Vendor |
| **A.5.21** | Managing information security in ICT supply chain | **Ya** | Pengendalian risiko produk/layanan rantai pasok TIK. | Sedang Berjalan | SOP Penilaian Risiko Rantai Pasok |
| **A.5.22** | Monitoring, review and change management of supplier services | **Ya** | Pengawasan berkala kinerja dan perubahan pada pihak ketiga. | Sudah Diimplementasikan | Laporan Evaluasi Vendor Tahunan |
| **A.5.23** | Information security for use of cloud services | **Ya** | Pengamanan akuisisi, penggunaan, dan penghentian layanan Cloud. | Sudah Diimplementasikan | Standar Keamanan Cloud (IaaS/PaaS/SaaS) |
| **A.5.24** | Information security incident management planning | **Ya** | Perencanaan penanganan insiden keamanan siber. | Sudah Diimplementasikan | Rencana Penanganan Insiden (IRP) |
| **A.5.25** | Assessment and decision on information security events | **Ya** | Evaluasi apakah *event* dikategorikan sebagai insiden. | Sudah Diimplementasikan | SOP Klasifikasi Insiden Siber |
| **A.5.26** | Response to information security incidents | **Ya** | Pelaksanaan tindakan penanggulangan insiden sesuai IRP. | Sudah Diimplementasikan | Laporan Penanganan Insiden (Post-Mortem) |
| **A.5.27** | Learning from information security incidents | **Ya** | Pembelajaran pasca-insiden untuk perbaikan kontrol. | Sudah Diimplementasikan | Dokumen Lessons Learned Insiden |
| **A.5.28** | Collection of evidence | **Ya** | Pengumpulan dan pelestarian bukti digital untuk legal. | Sudah Diimplementasikan | Prosedur Digital Forensik |
| **A.5.29** | Information security during disruption | **Ya** | Memastikan keamanan tetap terjaga saat kondisi darurat/krisis. | Sudah Diimplementasikan | Kebijakan Keamanan dalam BCP |
| **A.5.30** | ICT readiness for business continuity | **Ya** | Kesiapan infrastruktur TIK untuk keberlangsungan bisnis (DRP). | Sudah Diimplementasikan | Dokumen Disaster Recovery Plan (DRP) |
| **A.5.31** | Legal, statutory, regulatory and contractual requirements | **Ya** | Kepatuhan pada UU PDP, UU ITE, dan aturan regulasi sektor. | Sudah Diimplementasikan | Register Regulasi & Kepatuhan Hukum |
| **A.5.32** | Intellectual property rights | **Ya** | Perlindungan hak kekayaan intelektual & lisensi software. | Sudah Diimplementasikan | Inventaris Lisensi Perangkat Lunak |
| **A.5.33** | Protection of records | **Ya** | Perlindungan rekam jejak audit dan dokumen penting organisasi. | Sudah Diimplementasikan | Kebijakan Retensi & Perlindungan Arsip |
| **A.5.34** | Privacy and protection of PII | **Ya** | Perlindungan data pribadi (PII) sesuai UU PDP. | Sudah Diimplementasikan | Kebijakan Privasi & Data Protection Policy |
| **A.5.35** | Independent review of information security | **Ya** | Audit independen pelaksanaan keamanan informasi. | Sudah Diimplementasikan | Laporan Audit Eksternal / Internal ISMS |
| **A.5.36** | Compliance with policies and standards for security | **Ya** | Pemeriksaan kepatuhan internal terhadap aturan keamanan. | Sudah Diimplementasikan | Laporan Kepatuhan Internal Bulanan |
| **A.5.37** | Documented operating procedures | **Ya** | Ketersediaan SOP teknis operasional bagi personel TIK. | Sudah Diimplementasikan | Kumpulan SOP Operasional TIK |

---

#### DOMAIN 2: PEOPLE CONTROLS (8 Kontrol: A.6.1 s/d A.6.8)

| No. Kontrol | Nama Kontrol Keamanan (Annex A ISO 27001:2022) | Relevan (Ya/Tidak) | Justifikasi Penerapan (Inclusion) / Pengecualian (Exclusion) | Status Implementasi | Dokumen Kebijakan / Bukti Terkait |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **A.6.1** | Screening | **Ya** | Uji kelayakan dan pemeriksaan latar belakang calon pegawai. | Sudah Diimplementasikan | Prosedur Background Check HR |
| **A.6.2** | Terms and conditions of employment | **Ya** | Penetapan tanggung jawab keamanan pada perjanjian kerja (PKWT/PKWTT). | Sudah Diimplementasikan | Klausul Keamanan pada Kontrak Kerja |
| **A.6.3** | Information security awareness, education and training | **Ya** | Edukasi dan pelatihan keamanan informasi berkala untuk seluruh staf. | Sudah Diimplementasikan | Program & Log Edukasi Awareness |
| **A.6.4** | Disciplinary process | **Ya** | Proses sanksi disiplin bagi pelanggar kebijakan keamanan. | Sudah Diimplementasikan | Peraturan Perusahaan & Prosedur Sanksi |
| **A.6.5** | Responsibilities after termination or change of employment | **Ya** | Keberlakuan kewajiban menjaga kerahasiaan pasca-kerja. | Sudah Diimplementasikan | Surat Pernyataan Kerahasiaan Offboarding |
| **A.6.6** | Confidentiality or non-disclosure agreements | **Ya** | Penandatanganan NDA oleh karyawan dan pihak ketiga. | Sudah Diimplementasikan | Dokumen NDA Karyawan & Vendor |
| **A.6.7** | Remote working | **Ya** | Pengamanan kerja jarak jauh (*Work From Home / Remote*). | Sudah Diimplementasikan | Kebijakan WFH & Teleworking Security |
| **A.6.8** | Information security event reporting | **Ya** | Fasilitas pelaporan insiden/kejadian mencurigakan oleh karyawan. | Sudah Diimplementasikan | Form & Portal Reporting Event Keamanan |

---

#### DOMAIN 3: PHYSICAL CONTROLS (14 Kontrol: A.7.1 s/d A.7.14)

| No. Kontrol | Nama Kontrol Keamanan (Annex A ISO 27001:2022) | Relevan (Ya/Tidak) | Justifikasi Penerapan (Inclusion) / Pengecualian (Exclusion) | Status Implementasi | Dokumen Kebijakan / Bukti Terkait |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **A.7.1** | Physical security perimeters | **Ya** | Perimeter keamanan gedung dan ruang server. | Sudah Diimplementasikan | SOP Keamanan Fisik Gedung |
| **A.7.2** | Physical entry | **Ya** | Akses masuk menggunakan kartu akses (Access Card) & Biometrik. | Sudah Diimplementasikan | Log Akses Entry Ruang Server |
| **A.7.3** | Securing offices, rooms and facilities | **Ya** | Perlindungan fisik area kerja terbatas (*Restricted Area*). | Sudah Diimplementasikan | Aturan Masuk Area Terbatas |
| **A.7.4** | Physical security monitoring | **Ya** | Pengawasan pengawasan CCTV 24/7 di area kritikal. | Sudah Diimplementasikan | Rekaman & Rekam Jejak CCTV |
| **A.7.5** | Protecting against physical and environmental threats | **Ya** | Mitigasi risiko kebakaran, banjir, dan bencana lingkungan. | Sudah Diimplementasikan | Sertifikat Pemadam APAR & FM200 |
| **A.7.6** | Working in secure areas | **Ya** | Aturan kerja di ruang server/data center. | Sudah Diimplementasikan | SOP Pengawasan Ruang Data Center |
| **A.7.7** | Clear desk and clear screen | **Ya** | Kewajiban meja bersih dari dokumen dan layar terkunci (*Lock Screen*). | Sudah Diimplementasikan | Kebijakan Clear Desk & Clear Screen |
| **A.7.8** | Equipment siting and protection | **Ya** | Penempatan server dan rack di lokasi aman. | Sudah Diimplementasikan | Layout Topology Ruang Server |
| **A.7.9** | Security of assets off-premises | **Ya** | Pengamanan laptop/perangkat kerja di luar kantor. | Sudah Diimplementasikan | Kebijakan Keamanan Perangkat Luar |
| **A.7.10** | Storage media | **Ya** | Pengelolaan media penyimpanan (Harddisk/Flashdisk/Tape). | Sudah Diimplementasikan | SOP Penanganan Media Storage |
| **A.7.11** | Supporting utilities | **Ya** | Perlindungan ketersediaan listrik (UPS/Genset) & AC presisi. | Sudah Diimplementasikan | Log Pemeliharaan UPS & Genset |
| **A.7.12** | Cabling security | **Ya** | Pelindung kabel data dan listrik dari gangguan/intersepsi. | Sudah Diimplementasikan | Standar Pengabelan Terproteksi |
| **A.7.13** | Equipment maintenance | **Ya** | Pemeliharaan berkala atas infrastruktur fisik TIK. | Sudah Diimplementasikan | Jadwal Maintenance Alat TIK |
| **A.7.14** | Secure disposal or re-use of equipment | **Ya** | Sanitasi data (*Data Wiping*) sebelum media dimusnahkan/dijual. | Sudah Diimplementasikan | Berita Acara Sanitasi Media & Degaussing |

---

#### DOMAIN 4: TECHNOLOGICAL CONTROLS (34 Kontrol: A.8.1 s/d A.8.34)

| No. Kontrol | Nama Kontrol Keamanan (Annex A ISO 27001:2022) | Relevan (Ya/Tidak) | Justifikasi Penerapan (Inclusion) / Pengecualian (Exclusion) | Status Implementasi | Dokumen Kebijakan / Bukti Terkait |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **A.8.1** | User end point devices | **Ya** | Pengamanan laptop/desktop pengguna (Antivirus EDR, Disk Encryption). | Sudah Diimplementasikan | Kebijakan Endpoint Security & EDR |
| **A.8.2** | Privileged access rights | **Ya** | Pembatasan & pengawasan ketat hak akses administrator. | Sudah Diimplementasikan | SOP Privileged Access Management (PAM) |
| **A.8.3** | Information access restriction | **Ya** | Pembatasan akses aplikasi & data berdasarkan peran (*RBAC*). | Sudah Diimplementasikan | Konfigurasi RBAC Sistem |
| **A.8.4** | Access to source code | **Ya** | Pembatasan akses *source code* hanya untuk pengembang terotorisasi. | Sudah Diimplementasikan | Konfigurasi Repositori Git & Protected Branch |
| **A.8.5** | Secure authentication | **Ya** | Penerapan MFA dan otentikasi aman berbasis protokol OAuth2/SAML. | Sudah Diimplementasikan | Arsitektur Otentikasi Terpusat (SSO) |
| **A.8.6** | Capacity management | **Ya** | Pemantauan pemakaian CPU, Memori, dan Storage server. | Sudah Diimplementasikan | Dashboard Monitoring Kapasitas (Grafana) |
| **A.8.7** | Protection against malware | **Ya** | Perlindungan malware tersentralisasi pada seluruh instansi. | Sudah Diimplementasikan | Console Antivirus / Antimalware |
| **A.8.8** | Management of technical vulnerabilities | **Ya** | Pemindaian kerentanan (*Vulnerability Assessment*) & *Patching*. | Sudah Diimplementasikan | Laporan VA & Log Patch Management |
| **A.8.9** | Configuration management | **Ya** | Pengerasan konfigurasi (*Hardening*) server & perangkat jaringan. | Sudah Diimplementasikan | Dokumen Configuration Baseline |
| **A.8.10** | Information deletion | **Ya** | Penghapusan data aman saat tidak lagi diperlukan. | Sudah Diimplementasikan | SOP Data Purging & Deletion |
| **A.8.11** | Data masking | **Ya** | Penyamaran data sensitif (*Masking/Anonymization*) di aplikasi. | Sudah Diimplementasikan | Ketentuan Data Masking PII |
| **A.8.12** | Data leakage prevention | **Ya** | Pencegahan kebocoran data (*DLP*) melalui email/USB/web. | Sedang Berjalan | Kebijakan & Solusi Software DLP |
| **A.8.13** | Information backup | **Ya** | *Backup* data teratur dan pengujian *restore* berkala. | Sudah Diimplementasikan | SOP Backup & Laporan Uji Restore |
| **A.8.14** | Redundancy of information processing facilities | **Ya** | Arsitektur High Availability (HA) pada server & database. | Sudah Diimplementasikan | Arsitektur HA & Failover Cluster |
| **A.8.15** | Logging | **Ya** | Perekaman log aktivitas sistem & penyimpanan aman. | Sudah Diimplementasikan | Kebijakan Centralized Logging & SIEM |
| **A.8.16** | Monitoring activities | **Ya** | Pemantauan aktivitas anomali siber secara *real-time*. | Sudah Diimplementasikan | Dashboard SOC / Alerts Monitoring |
| **A.8.17** | Clock synchronization | **Ya** | Sinkronisasi waktu server dengan NTP Server terpercaya. | Sudah Diimplementasikan | Konfigurasi NTP Server (Stratum-1) |
| **A.8.18** | Use of privileged utility programs | **Ya** | Pengawasan penggunaan *tools* teknis khusus yang bisa bypass kontrol. | Sudah Diimplementasikan | SOP Penggunaan Utility Tools |
| **A.8.19** | Installation of software on operational systems | **Ya** | Larangan instalasi software tanpa izin pada server produksi. | Sudah Diimplementasikan | Kebijakan Software Installation |
| **A.8.20** | Networks security | **Ya** | Pengamanan perangkat jaringan (Firewall, Switch, Router). | Sudah Diimplementasikan | Konfigurasi Firewall & Rule Base |
| **A.8.21** | Security of network services | **Ya** | Pengaturan keamanaan pada layanan jaringan terkelola. | Sudah Diimplementasikan | SLA Keamanan Jaringan |
| **A.8.22** | Segregation of networks | **Ya** | Segregasi jaringan (VLAN, DMZ, Production, Management). | Sudah Diimplementasikan | Diagram Segmentasi Jaringan |
| **A.8.23** | Web filtering | **Ya** | Pembatasan akses situs web berbahaya / judi / malware. | Sudah Diimplementasikan | Aturan Web Filter / Proxy |
| **A.8.24** | Use of cryptography | **Ya** | Enkripsi data *at-rest* (AES-256) dan data *in-transit* (TLS 1.3). | Sudah Diimplementasikan | Standar Enkripsi & Manajemen Kunci |
| **A.8.25** | Secure development life cycle | **Ya** | Penerapan Secure SDLC pada pengembangan aplikasi. | Sudah Diimplementasikan | Panduan Secure SDLC |
| **A.8.26** | Application security requirements | **Ya** | Pendefinisian kebutuhan keamanan pada SRS aplikasi baru. | Sudah Diimplementasikan | Checklist Security Requirement |
| **A.8.27** | Secure system architecture and engineering principles | **Ya** | Prinsip arsitektur aman (*Defense in Depth, Zero Trust*). | Sudah Diimplementasikan | Cetak Biru Arsitektur Keamanan |
| **A.8.28** | Secure coding | **Ya** | Standar penulisan koding aman (OWASP Top 10 Guidelines). | Sudah Diimplementasikan | Pedoman Secure Coding Karyawan |
| **A.8.29** | Security testing in development and acceptance | **Ya** | Uji Penetrasi (*Pentest*) sebelum aplikasi dirilis ke produksi. | Sudah Diimplementasikan | Laporan Uji Penetrasi (Pentest Report) |
| **A.8.30** | Outsourced development | **Ya** | Pengawasan keamanan pada pengembangan aplikasi oleh vendor. | Sudah Diimplementasikan | SOP Audit Koding Pengembang Luar |
| **A.8.31** | Separation of development, test and production environments | **Ya** | Pemisahan lingkungan Dev, Staging, dan Prod secara fisik/logis. | Sudah Diimplementasikan | Arsitektur Lingkungan Terpisah |
| **A.8.32** | Change management | **Ya** | Manajemen perubahan (*Change Control Board*) sebelum deployment. | Sudah Diimplementasikan | SOP Manajemen Perubahan System |
| **A.8.33** | Test information | **Ya** | Larangan penggunaan data produksi sensitif pada lingkungan uji. | Sudah Diimplementasikan | Kebijakan Penggunaan Data Uji |
| **A.8.34** | Protection of information systems during audit testing | **Ya** | Perencanaan uji audit agar tidak mengganggu operasional sistem. | Sudah Diimplementasikan | Protokol Pelaksanaan Audit Sistem |

---
*Dokumen ini merupakan bagian integral dari Sistem Manajemen Keamanan Informasi (ISMS) ISO/IEC 27001:2022.*
