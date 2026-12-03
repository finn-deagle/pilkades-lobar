# TEMPLAT PRAKTIS DOKUMEN DPIA & FORMULIR NOTIFIKASI KEGAGALAN PDP (UU NO. 27 TAHUN 2022)

Dokumen ini berisi templat operasional terpadu yang dirancang sesuai dengan standar kepatuhan **Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)**. Templat ini terbagi menjadi dua bagian utama:
1. **Bagian A: Data Protection Impact Assessment (DPIA) / Penilaian Dampak Pelindungan Data Pribadi** (Sesuai Pasal 34 UU PDP).
2. **Bagian B: Formulir Notifikasi Kegagalan Pelindungan Data Pribadi (Data Breach Notification Form)** (Sesuai Pasal 46 UU PDP).

---

# BAGIAN A: TEMPLATE DOKUMEN DATA PROTECTION IMPACT ASSESSMENT (DPIA)
*(Sesuai Pasal 34 Undang-Undang Nomor 27 Tahun 2022)*

## LEMBAR PENGESAHAN DOKUMEN DPIA
* **Nama Proyek / Sistem / Aktivitas Pemrosesan**: [Isi Nama Sistem / Produk / Inisiatif]
* **Nomor Dokumen DPIA**: DPIA-PDP-[KodeOrganisasi]-[Tahun]-[NomorUrut]
* **Tanggal Penyusunan**: [DD MMMM YYYY]
* **Versi Dokumen**: v1.0
* **Pengendali Data Pribadi**: [Nama Instansi / Perusahaan / Badan Publik]

| Peran | Nama / Jabatan | Tanda Tangan | Tanggal |
| :--- | :--- | :--- | :--- |
| **Penyusun DPIA** | [Nama & Jabatan Project Manager / Data Owner] | __________________ | [DD/MM/YYYY] |
| **Ditinjau oleh DPO** | [Nama & Jabatan Pejabat PDP / Data Protection Officer] | __________________ | [DD/MM/YYYY] |
| **Disetujui oleh (Executive)** | [Nama & Jabatan Direksi / Pimpinan Organisasi] | __________________ | [DD/MM/YYYY] |

---

## 1. INFORMASI UMUM & AKSESIBILITAS PEMROSESAN
### 1.1 Identitas Pengendali Data & Pihak Terlibat
* **Nama Pengendali Data Pribadi**: [Nama Resmi Organisasi]
* **Alamat Kantor / Domisili Hukum**: [Alamat Lengkap]
* **Narahubung Utama (DPO / Petugas PDP)**: [Nama, Email, Nomor Telepon]
* **Prosesor Data Pribadi (Pihak Ketiga/Vendor)**: [Daftar Vendor/Prosesor Data jika ada, atau "Tidak Ada"]
* **Pengendali Data Bersama (Joint Controller)**: [Daftar Pengendali Bersama sesuai Pasal 18, atau "Tidak Ada"]

### 1.2 Ringkasan Singkat Pemrosesan
[Jelaskan secara ringkas latar belakang, tujuan bisnis/layanan, dan gambaran umum aktivitas pemrosesan data pribadi yang dinilai]

---

## 2. AMBANG BATAS KRITERIA WAJIB DPIA (PASAL 34 AYAT 2)
Penilaian dampak wajib dilakukan jika pemrosesan memiliki potensi risiko tinggi terhadap Subjek Data Pribadi. Berikan tanda centang ($\checkmark$) pada kriteria yang relevan:

* [ ] **A. Keputusan Otomatis Berdampak Signifikan (Pasal 34 ayat 2a)**: Pemrosesan melibatkan pengambilan keputusan berbasis pemrofilan (*profiling*) atau otomatisasi tanpa intervensi manusia yang berdampak hukum/signifikan.
* [ ] **B. Pemrosesan Data Spesifik (Pasal 34 ayat 2b)**: Mengolah data kesehatan, biometrik, genetika, catatan kejahatan, data anak, data keuangan pribadi (Pasal 4 ayat 2).
* [ ] **C. Pemrosesan Skala Besar (Pasal 34 ayat 2c)**: Mengolah data pribadi dalam jumlah volume subjek data yang besar, durasi panjang, atau cakupan geografis luas.
* [ ] **D. Pemantauan Sistematis & Evaluasi (Pasal 34 ayat 2d)**: Kegiatan penskoran, pelacakan lokasi, atau pemantauan area publik/ruang siber secara berkelanjutan.
* [ ] **E. Pencocokan / Penggabungan Data (Pasal 34 ayat 2e)**: Penggabungan sekelompok dataset dari berbagai sumber yang berbeda di luar ekspektasi awal subjek data.
* [ ] **F. Penggunaan Teknologi Baru (Pasal 34 ayat 2f)**: Penerapan AI/Machine Learning, pengenalan wajah (*facial recognition*), IoT, atau teknologi terkini yang belum teruji dampaknya.
* [ ] **G. Pembatasan Hak Subjek Data (Pasal 34 ayat 2g)**: Pemrosesan yang berpotensi menghalangi Subjek Data dalam melaksanakan hak-haknya (Pasal 5 - Pasal 13).

*Justifikasi Pelaksanaan DPIA*: [Jika ada 1 atau lebih kotak tercentang, jelaskan alasan mengapa sistem ini dikategorikan berisiko tinggi]

---

## 3. DESKRIPSI RINCI PEMROSESAN & ALUR DATA (DATA FLOW)
### 3.1 Jenis Data Pribadi yang Diproses
| Kategori Data | Jenis Data Spesifik (Pasal 4) | Sumber Data | Jumlah Estimasi Subjek Data |
| :--- | :--- | :--- | :--- |
| **Data Umum** | Nama, Gender, Agama, No. HP, Email | Input Langsung Subjek Data | [contoh: 100.000 Subjek] |
| **Data Spesifik** | Data Keuangan / Rekening, Biometrik | Formulir Registrasi & Verifikasi | [contoh: 100.000 Subjek] |

### 3.2 Siklus Pemrosesan Data (Pasal 16 Ayat 1)
1. **Pemerolehan & Pengumpulan**: [Jelaskan metode pengumpulan: aplikasi mobile, web, API, formulir fisik]
2. **Pengolahan & Penganalisisan**: [Jelaskan logika pemrosesan, algoritma, atau sistem backend yang digunakan]
3. **Penyimpanan & Retensi**: [Jelaskan lokasi server, cloud provider, dan masa retensi data]
4. **Perbaikan & Pembaruan**: [Jelaskan mekanisme verifikasi akurasi data (Pasal 29-30)]
5. **Penampilan, Pengungkapan, Transfer**: [Jelaskan siapa saja yang dapat mengakses data & mekanisme transfer lintas batas (Pasal 55-56)]
6. **Penghapusan & Pemusnahan**: [Jelaskan kriteria dan metode pemusnahan data saat masa retensi berakhir (Pasal 43-44)]

---

## 4. ANALISIS KELAYAKAN, KEBUTUHAN, & PROPORSIONALITAS
### 4.1 Dasar Hukum Pemrosesan / Lawful Basis (Pasal 20 Ayat 2)
Pilih setidaknya satu dasar legal pemrosesan yang sah:
* [ ] **A. Persetujuan Eksplisit (Consent)**: Persetujuan tertulis/terekam yang sah secara eksplisit dari Subjek Data (Pasal 22).
* [ ] **B. Pemenuhan Kewajiban Perjanjian (Contract)**: Pemrosesan diperlukan untuk pelaksanaan kontrak dengan Subjek Data.
* [ ] **C. Pemenuhan Kewajiban Hukum (Legal Obligation)**: Pemrosesan diwajibkan oleh Peraturan Perundang-Undangan.
* [ ] **D. Pelindungan Kepentingan Vital (Vital Interest)**: Pemrosesan untuk menyelamatkan nyawa/kesehatan fisik mendesak Subjek Data.
* [ ] **E. Pelaksanaan Tugas Kepentingan Umum / Pelayanan Publik (Public Interest)**: Pelaksanaan kewenangan resmi badan publik.
* [ ] **F. Pemenuhan Kepentingan yang Sah (Legitimate Interest)**: Memperhatikan keseimbangan antara kepentingan Pengendali dan hak Subjek Data.

### 4.2 Analisis Kepatuhan Asas Pelindungan Data (Pasal 3 & Pasal 16)
* **Kelimbitan Data (Data Minimization)**: Apakah data yang dikumpulkan benar-benar terbatas dan spesifik hanya untuk tujuan yang ditetapkan? *(Ya / Tidak - Jelaskan)*
* **Transparansi & Pemberitahuan**: Bagaimana pemberitahuan kebijakan privasi (*privacy notice*) disampaikan kepada Subjek Data?
* **Akurasi & Integritas**: Mekanisme apa yang menjamin data mutakhir dan tidak menyesatkan?
* **Pembatasan Storage / Retensi**: Berapa lama data disimpan sebelum dihapus secara otomatis/manual?

---

## 5. PENILAIAN RISIKO DAN IDENTIFIKASI DAMPAK
Gunakan rumus risiko: $	ext{Skor Risiko} = 	ext{Dampak (Impact 1-5)} 	imes 	ext{Kemungkinan (Likelihood 1-5)}$.

| ID Risiko | Ancaman / Skenario Risiko | Potensi Dampak bagi Subjek Data (Diskriminasi, Kerugian Finansial, Kebocoran Data, Kerusakan Reputasi) | Impact (1-5) | Likelihood (1-5) | Skor Risiko Awal | Tingkat Risiko (Low/Med/High) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **R-01** | Akses tidak sah ke database data spesifik (keuangan/biometrik) oleh peretas. | Kerugian finansial, pencurian identitas, kejahatan *phishing*. | 5 | 3 | 15 | **HIGH** |
| **R-02** | Penggunaan data untuk pemrofilan kredit tanpa persetujuan eksplisit. | Diskriminasi layanan, pelanggaran hak keberatan (Pasal 10). | 4 | 3 | 12 | **MEDIUM** |
| **R-03** | Penyimpanan data melampaui masa retensi tanpa penghapusan terjadwal. | Pelanggaran hukum (Pasal 43-44), sanksi administratif. | 3 | 4 | 12 | **MEDIUM** |

---

## 6. RENCANA MITIGASI RISIKO & KONTROL PENGAMANAN
| ID Risiko | Kontrol Mitigasi Risiko (Teknis & Operasional - Pasal 35) | Penanggung Jawab | Target Selesai | Skor Impact Residual | Skor Likelihood Residual | Skor Risiko Residual | Status Risiko |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **R-01** | Enkripsi data *at-rest* (AES-256), *Multi-Factor Authentication* (MFA), & audit *penetration testing* berkala. | Head of IT Security | [DD/MM/YYYY] | 4 | 1 | 4 (LOW) | **ACCEPTED** |
| **R-02** | Pembaruan UI/UX untuk menyertakan *opt-in checkbox* terpisah bagi aktivitas pemrofilan. | Product Manager | [DD/MM/YYYY] | 2 | 2 | 4 (LOW) | **ACCEPTED** |
| **R-03** | Implementasi skrip otomatisasi *data purging* berdasarkan tanggal retensi dokumen. | Database Admin | [DD/MM/YYYY] | 2 | 1 | 2 (LOW) | **ACCEPTED** |

---

## 7. KONSULTASI STAKEHOLDERS & DPO
* **Panduan / Rekomendasi DPO (Data Protection Officer)**:
  [Tuliskan pendapat resmi DPO mengenai kesiapan mitigasi risiko dan kepatuhan sistem terhadap UU PDP]
* **Hasil Konsultasi Subjek Data / Publik (Jika Ada)**:
  [Tuliskan hasil *usability testing*, survei privasi, atau konsultasi publik jika pemrosesan berdampak luas]

---

## 8. KESIMPULAN & HASIL PENILAIAN DPIA
* [ ] **DISETUJUI**: Pemrosesan data dapat dilanjutkan dengan mengimplementasikan seluruh kontrol mitigasi risiko yang direncanakan.
* [ ] **DISETUJUI DENGAN SYARAT**: Pemrosesan ditunda sampai kontrol mitigasi risiko utama (High Risk) selesai diimplementasikan.
* [ ] **DITOLAK**: Tingkat risiko residual masih terlalu tinggi dan melanggar ketentuan UU PDP. Pemrosesan tidak boleh dilaksanakan.

---
---

# BAGIAN B: TEMPLATE FORMULIR NOTIFIKASI KEGAGALAN PELINDUNGAN DATA PRIBADI (DATA BREACH NOTIFICATION FORM)
*(Sesuai Pasal 46 Undang-Undang Nomor 27 Tahun 2022)*

> **CATATAN HUKUM PENTING (PASAL 46 AYAT 1)**:
> Dalam hal terjadi kegagalan Pelindungan Data Pribadi, Pengendali Data Pribadi **WAJIB menyampaikan pemberitahuan secara tertulis paling lambat $3 	imes 24$ (tiga kali dua puluh empat) jam** terhitung sejak insiden teridentifikasi kepada:
> 1. Subjek Data Pribadi; dan
> 2. Lembaga Pelindungan Data Pribadi (Lembaga PDP).

## LEMBAR KONTROL NOTIFIKASI INSIDEN
* **ID Insiden Kebocoran**: BREACH-PDP-[Tahun]-[NomorUrut]
* **Tanggal & Waktu Kebocoran Terjadi**: [DD MMMM YYYY, HH:MM WIB]
* **Tanggal & Waktu Insiden Terdeteksi**: [DD MMMM YYYY, HH:MM WIB]
* **Batas Akhir Pelaporan ($3 	imes 24$ Jam)**: [DD MMMM YYYY, HH:MM WIB]
* **Status Laporan**: [Draft / Pelaporan Resmi ke Lembaga PDP / Pelaporan ke Subjek Data / Laporan Akhir]

---

## 1. IDENTITAS PENGENDALI DATA & PELAPOR
* **Nama Organisasi / Pengendali Data**: [Nama Instansi / Badan Publik / Perusahaan]
* **Alamat Domisili Hukum**: [Alamat Lengkap]
* **Nama Pejabat Pelapor / DPO**: [Nama & Jabatan DPO/CISO]
* **Kontak Darurat (Telepon & Email)**: [Nomor Telepon & Email 24/7]

---

## 2. RINCIAN INSIDEN KEGAGALAN PDP (PASAL 46 AYAT 2A & 2B)
### 2.1 Kapan dan Bagaimana Data Pribadi Terungkap (Pasal 46 Ayat 2b)
* **Kronologi Kejadian**: [Jelaskan secara mendetail kronologi ditemukannya insiden, vektor serangan/penyebab kegagalan, dan durasi keterpaparan]
* **Penyebab Utama Kegagalan**:
  * [ ] Serangan Siber Eksternal (Ransomware, Hacking, Malware, Phishing)
  * [ ] Akses Tidak Sah Internal (Insider Threat / Kelalaian Pegawai)
  * [ ] Kegagalan Teknis / Kerusakan Hardware/Software/Sistem
  * [ ] Kehilangan / Pencurian Media Penyimpanan Fisik (Laptop, Flashdisk, Harddisk)
  * [ ] Kesalahan Konfigurasi Server / Database Terbuka (*Exposed Bucket/Database*)

### 2.2 Rincian Data Pribadi yang Terungkap (Pasal 46 Ayat 2a)
* **Estimasi Jumlah Subjek Data Terdampak**: [Contoh: 50.000 Individu]
* **Jenis Data Pribadi Umum yang Terungkap**:
  * [ ] Nama Lengkap, Jenis Kelamin, Agama, Status Perkawinan
  * [ ] Nomor HP, Email, Alamat Rumah, IP Address
* **Jenis Data Pribadi Spesifik yang Terungkap (Risiko Tinggi)**:
  * [ ] Data & Informasi Kesehatan / Rekam Medis
  * [ ] Data Biometrik / Sidik Jari / Wajah
  * [ ] Data Keuangan Pribadi / No. Rekening / Kartu Kredit
  * [ ] Catatan Kejahatan
  * [ ] Data Anak
* **Format Data Terungkap**: [Plaintext / Enkripsi Terurai / Hash]

---

## 3. ANALISIS DAMPAK & POTENSI RISIKO BAGI SUBJEK DATA
Jelaskan analisis potensi bahaya langsung dan tidak langsung bagi Subjek Data Pribadi:
* **Potensi Kerugian Finansial**: [Misal: risiko penipuan perbankan, transaksi tidak sah]
* **Potensi Pencurian Identitas & Phishing**: [Misal: penggunaan data untuk pinjaman online ilegal]
* **Potensi Kerugian Fisik & Psikologis**: [Misal: intimidasi, diskriminasi, atau pemerasan]

---

## 4. UPAYA PENANGANAN DAN PEMULIHAN (PASAL 46 AYAT 2C)
Tuliskan tindakan korektif cepat dan penanganan jangka panjang yang telah/sedang dilakukan oleh Pengendali Data Pribadi:

### 4.1 Tindakan Pengisolasian & Mitigasi Segera (Langkah Cepat)
1. **Penghentian Akses / Pengisolasian Server**: [Jelaskan tindakan teknis mematikan koneksi/server terdampak pada HH:MM]
2. **Penutupan Kerentanan (Patching / Re-configuration)**: [Jelaskan perbaikan celah keamanan yang dimasuki peretas]
3. **Reset Kredensial Pengguna**: [Jelaskan tindakan pemaksaan pembaharuan kata sandi/token]

### 4.2 Langkah Pemulihan & Pencegahan Ke Depan
1. Audit Forensik Digital oleh Pihak Ketiga Independen.
2. Peningkatan Pengamanan Sistem (Implementasi WAF, SIEM, SOC 24/7).
3. Peninjauan Ulang Kebijakan Hak Akses (*Zero Trust Principle*).

---

## 5. DRAFT SURAT NOTIFIKASI RESMI KEPADA SUBJEK DATA PRIBADI
*(Wajib Disampaikan Tertulis Paling Lambat $3 	imes 24$ Jam - Pasal 46 Ayat 1a)*

```text
HAL: PEMBERITAHUAN KEGAGALAN PELINDUNGAN DATA PRIBADI
KEPADA YTH: [Nama Subjek Data Pribadi]

Dengan hormat,

Kami dari [Nama Pengendali Data] menyampaikan pemberitahuan resmi bahwa telah terjadi insiden keamanan yang berdampak pada Data Pribadi Anda pada tanggal [DD MMMM YYYY].

1. DATA PRIBADI YANG TERDAMPAK:
Data Pribadi Anda yang teridentifikasi mengalami potensi keterpaparan meliputi: [Sebutkan jenis data: Nama, No. HP, Email, Data Transaksi, dll].

2. KRONOLOGI PENYEBAB INSIDEN:
Insiden terjadi pada [Tanggal/Waktu] akibat [Jelaskan secara singkat dan transparan penyebab insiden].

3. LANGKAH PENANGANAN YANG TELAH KAMI LAKUKAN:
Tim Keamanan Cyber kami telah melakukan isolasi sistem, menutup celah keamanan, serta melaporkan insiden ini secara resmi kepada Lembaga Pelindungan Data Pribadi (Lembaga PDP).

4. REKOMENDASI TINDAKAN PEMULIHAN BAGI ANDA:
Untuk menjaga keamanan akun Anda, kami sangat menyarankan Anda untuk segera:
a. Mengubah kata sandi (password) akun Anda di platform kami dan platform lain yang menggunakan password serupa.
b. Memperhatikan potensi email/Pesan WhatsApp penipuan (phishing) yang mengatasnamakan pihak kami.
c. Mengaktifkan fitur Autentikasi Dua Faktor (2FA).

Kami menyampaikan permohonan maaf yang sebesar-besarnya atas ketidaknyamanan ini. Untuk informasi dan bantuan lebih lanjut, Anda dapat menghubungi Data Protection Officer (DPO) kami melalui email: [email DPO] atau telepon: [Nomor Telepon DPO].

Hormat kami,
[Nama Organisasi Pengendali Data]
[Nama DPO / Direksi]
```

---

## 6. DRAFT SURAT NOTIFIKASI RESMI KEPADA LEMBAGA PDP
*(Wajib Disampaikan Tertulis Paling Lambat $3 	imes 24$ Jam - Pasal 46 Ayat 1b)*

```text
NOMOR: BREACH-NOTIF/[KodeOrganisasi]/[Tahun]
LAMPIRAN: 1 (satu) Berkas Analisis Insiden Teknis
HAL: LAPORAN RESMI KEGAGALAN PELINDUNGAN DATA PRIBADI (PASAL 46 UU PDP)

KEPADA YTH:
KEPALA LEMBAGA PELINDUNGAN DATA PRIBADI REPUBLIK INDONESIA
Di Tempat

Dengan hormat,

Sehubungan dengan ketentuan Pasal 46 Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, kami yang bertanda tangan di bawah ini:

Nama Pengendali Data  : [Nama Instansi / Badan Publik / Korporasi]
Alamat                : [Alamat Lengkap]
Narahubung / DPO      : [Nama DPO, No. HP, Email]

Dengan ini melaporkan secara resmi insiden kegagalan Pelindungan Data Pribadi dengan rincian sebagai berikut:

1. RINCIAN DATA TERUNGKAP:
   - Jumlah Subjek Data Terdampak : [Jumlah Estimasi]
   - Jenis Data Pribadi           : [Data Umum / Data Spesifik]
2. KRONOLOGI DAN WAKTU INSIDEN:
   - Waktu Terjadi / Terdeteksi   : [DD/MM/YYYY HH:MM WIB]
   - Vektor Kebocoran Data        : [Jelaskan rinci serangan/kegagalan]
3. LANGKAH PENANGANAN & PEMULIHAN:
   [Jelaskan rincian isolasi sistem, perbaikan celah, audit forensik, dan pemberitahuan ke subjek data]

Demikian laporan notifikasi ini kami sampaikan dalam tenggat waktu $3	imes24$ jam sebagai wujud kepatuhan terhadap UU Pelindungan Data Pribadi.

[Kota], [Tanggal/Bulan/Tahun]
Pengendali Data Pribadi,

[Tanda Tangan & Stempel Resmi]
[Nama Terang Direktur / Pimpinan Organisasi]
```

---

## 7. LEMBAR PENGESAHAN NOTIFIKASI INSIDEN
* **Disusun oleh (DPO)**: _______________________ (Tanggal: ____________)
* **Disetujui oleh (CISO/IT Director)**: _______________________ (Tanggal: ____________)
* **Disetujui oleh (CEO/Pimpinan)**: _______________________ (Tanggal: ____________)
