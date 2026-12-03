# Knowledge Base: Peraturan BSSN Nomor 4 Tahun 2021
## Pedoman Manajemen Keamanan Informasi SPBE & Standar Teknis dan Prosedur Keamanan SPBE

---

## 1. Landasan Hukum, Landasan Operasional, & Identitas Peraturan

### 1.1 Identitas Resmi
* **Judul Peraturan**: Peraturan Badan Siber dan Sandi Negara Nomor 4 Tahun 2021 tentang Pedoman Manajemen Keamanan Informasi Sistem Pemerintahan Berbasis Elektronik dan Standar Teknis dan Prosedur Keamanan Sistem Pemerintahan Berbasis Elektronik.
* **Instansi Penerbit**: Badan Siber dan Sandi Negara (BSSN).
* **Penandatangan**: Kepala BSSN Hinsa Siburian.
* **Tanggal Ditetapkan**: 19 Mei 2021.
* **Tanggal Diundangkan**: 21 Mei 2021 (Berita Negara Republik Indonesia Tahun 2021 Nomor 541).

### 1.2 Landasan Hukum Pembentukan
1. **Pasal 41 ayat (4) dan Pasal 48 ayat (5) Peraturan Presiden Nomor 95 Tahun 2018** tentang Sistem Pemerintahan Berbasis Elektronik (SPBE).
2. **Peraturan Presiden Nomor 28 Tahun 2021** tentang Badan Siber dan Sandi Negara.
3. **Peraturan Badan Siber dan Sandi Negara Nomor 2 Tahun 2018** tentang Organisasi dan Tata Kerja BSSN.

### 1.3 Maksud dan Tujuan Peraturan
* **Maksud**: Menyediakan acuan baku yang mengikat bagi seluruh Instansi Pusat dan Pemerintah Daerah dalam menyelenggarakan keamanan informasi dan menerapkan standar teknis keamanan pada SPBE.
* **Tujuan**: Memastikan terwujudnya keamanan SPBE yang efektif, efisien, berkesinambungan, serta menjamin keandalan, ketersediaan, kerahasiaan, keutuhan, keaslian, dan kenirsangkalan data/layanan SPBE nasional.

---

## 2. Ketentuan Umum & Definisi Operasional (BAB I - Pasal 1)

1. **Sistem Pemerintahan Berbasis Elektronik (SPBE)**: Penyelenggaraan pemerintahan yang memanfaatkan teknologi informasi dan komunikasi untuk memberikan layanan kepada pengguna SPBE.
2. **Badan Siber dan Sandi Negara (BSSN)**: Lembaga pemerintah yang menyelenggarakan tugas pemerintahan di bidang keamanan siber dan sandi negara.
3. **Keamanan SPBE**: Pengendalian keamanan yang terpadu dalam SPBE.
4. **Manajemen Keamanan SPBE**: Serangkaian proses untuk mencapai penerapan keamanan SPBE yang efektif, efisien, dan berkesinambungan, serta mendukung layanan SPBE yang berkualitas.
5. **Instansi Pusat**: Kementerian, lembaga pemerintah nonkementerian, kesekretariatan lembaga negara, kesekretariatan lembaga nonstruktural, dan lembaga pemerintah lainnya.
6. **Pemerintah Daerah**: Kepala daerah sebagai unsur penyelenggara pemerintahan daerah yang memimpin pelaksanaan urusan pemerintahan yang menjadi kewenangan daerah otonom.
7. **Layanan SPBE**: Keluaran yang dihasilkan oleh 1 (satu) atau beberapa fungsi aplikasi SPBE dan yang memiliki nilai manfaat.
8. **Aplikasi SPBE**: Satu atau sekumpulan program komputer dan prosedur yang dirancang untuk melakukan tugas atau fungsi Layanan SPBE.
9. **Jaringan Intra**: Jaringan tertutup yang menghubungkan antar simpul jaringan dalam suatu organisasi.
10. **Sistem Penghubung Layanan**: Perangkat integrasi/penghubung untuk melakukan pertukaran Layanan SPBE.
11. **Infrastruktur SPBE**: Semua perangkat keras, perangkat lunak, dan fasilitas yang menjadi penunjang utama untuk menjalankan sistem, aplikasi, komunikasi data, pengolahan dan penyimpanan data, perangkat integrasi/penghubung, dan perangkat elektronik lainnya.
12. **Application Programming Interface (API)**: Sekumpulan perintah, fungsi, serta protokol yang mengintegrasikan dua bagian dari aplikasi atau dengan aplikasi yang berbeda secara bersamaan.
13. **Pusat Data**: Fasilitas yang digunakan untuk penempatan sistem elektronik dan komponen terkait lainnya untuk keperluan penempatan, penyimpanan dan pengolahan data, dan pemulihan data.
14. **Pusat Data Nasional (PDN)**: Sekumpulan Pusat Data yang digunakan secara bagi pakai oleh Instansi Pusat dan Pemerintah Daerah, dan saling terhubung.

---

## 3. Pedoman Manajemen Keamanan Informasi SPBE (BAB II - Pasal 2 s/d 16)

Manajemen Keamanan Informasi SPBE dilaksanakan oleh setiap Instansi Pusat dan Pemerintah Daerah melalui 6 siklus proses utama yang ditetapkan oleh pimpinan Instansi Pusat / Kepala Daerah.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   SIKLUS MANAJEMEN KEAMANAN SPBE                       │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Penetapan Ruang Lingkup ──► 2. Penetapan Penanggung Jawab           │
│                                           │                            │
│ 6. Perbaikan Berkelanjutan ◄── 5. Evaluasi ◄── 4. Dukungan ◄── 3. Plan │
└────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Penetapan Ruang Lingkup (Pasal 4)
Penetapan ruang lingkup dilakukan oleh pimpinan Instansi Pusat / Kepala Daerah dengan mendefinisikan:
1. **Isu Internal Keamanan Informasi SPBE**: Didefinisikan berdasarkan area prioritas organisasi, yang mencakup sekurang-kurangnya:
   * Data dan Informasi SPBE;
   * Aplikasi SPBE;
   * Aset Infrastruktur SPBE; dan
   * Kebijakan keamanan informasi SPBE yang telah dimiliki.
2. **Isu Eksternal Keamanan Informasi SPBE**: Didefinisikan sesuai dengan ketentuan peraturan perundang-undangan (misalnya regulasi perlindungan data pribadi, standar internasional, serta potensi ancaman siber eksternal).

### 3.2 Penetapan Struktur Tata Kelola & Penanggung Jawab (Pasal 5 s/d 7)

```
                     ┌──────────────────────────────┐
                     │ Pimpinan Instansi / Sekda    │
                     │    (Koordinator SPBE)        │
                     └──────────────┬───────────────┘
                                    │
                                    ▼
                     ┌──────────────────────────────┐
                     │ Pelaksana Teknis Keamanan    │
                     └──────────────┬───────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌──────────────────────────────┐         ┌──────────────────────────────┐
│ Pejabat Pimpinan Tinggi      │         │ Pejabat Pimpinan Tinggi /    │
│ Pratama (Eselon II TIK/Siber)│         │ Administrator (Pemilik App)  │
└──────────────────────────────┘         └──────────────────────────────┘
```

* **Koordinator SPBE (Pasal 5)**: Dijabat oleh **Sekretaris Instansi Pusat** atau **Sekretaris Daerah (Sekda)** pada Pemerintah Daerah. Bertanggung jawab atas pengelolaan keamanan SPBE di tingkat instansi.
* **Pelaksana Teknis Keamanan SPBE (Pasal 6 & 7)**: Ditetapkan oleh Koordinator SPBE, terdiri atas:
  1. **Pejabat Pimpinan Tinggi Pratama (Eselon II) di Bidang Keamanan TIK**:
     * Memastikan penerapan standar teknis dan prosedur Keamanan SPBE.
     * Merumuskan, mengoordinasikan, dan melaksanakan program kerja serta anggaran Keamanan SPBE.
     * Melaporkan pelaksanaan manajemen keamanan informasi SPBE dan penerapan standar teknis/prosedur kepada Koordinator SPBE.
  2. **Pejabat Pimpinan Tinggi / Administrator (Eselon II/III) Pemilik/Pengembang Aplikasi SPBE**:
     * Menerapkan standar teknis dan prosedur keamanan aplikasi di unit kerjanya.
     * Memastikan seluruh pembangunan atau pengembangan Aplikasi dan Infrastruktur SPBE oleh pihak ketiga memenuhi standar teknis dan prosedur Keamanan SPBE.
     * Memastikan keberlangsungan proses bisnis SPBE (*business continuity*).
     * Berkoordinasi dengan pejabat keamanan TIK terkait perumusan program kerja dan anggaran Keamanan SPBE.

### 3.3 Perencanaan Program Kerja Keamanan SPBE (Pasal 8 s/d 13)
Perencanaan dilakukan oleh Pelaksana Teknis Keamanan SPBE dengan merumuskan program kerja berdasar kategori risiko SPBE dan menetapkan target realisasinya. 

Program kerja wajib mencakup 5 pilar utama:
1. **Edukasi Kesadaran Keamanan SPBE (Pasal 9)**: Dilaksanakan paling sedikit melalui kegiatan **sosialisasi** dan **pelatihan**.
2. **Penilaian Kerentanan Keamanan SPBE (Pasal 10)**:
   * Menginventarisasi seluruh aset SPBE (data/informasi, aplikasi, infrastruktur);
   * Mengidentifikasi kerentanan dan ancaman terhadap aset SPBE; dan
   * Mengukur tingkat risiko Keamanan SPBE.
3. **Peningkatan Keamanan SPBE (Pasal 11)**:
   * Menerapkan standar teknis dan prosedur Keamanan SPBE; dan
   * Menguji fungsi keamanan terhadap Aplikasi SPBE dan Infrastruktur SPBE.
4. **Penanganan Insiden Keamanan SPBE (Pasal 12)**:
   * Mengidentifikasi sumber serangan;
   * Menganalisis informasi insiden untuk penanganan lebih lanjut;
   * Memprioritaskan penanganan berdasar tingkat dampak;
   * Mendokumentasikan bukti insiden (*forensic evidence*); dan
   * Memitigasi/mengurangi dampak risiko Keamanan SPBE.
5. **Audit Keamanan SPBE (Pasal 13)**: Dilakukan secara berkala sesuai ketentuan peraturan perundang-undangan.

### 3.4 Dukungan Pengoperasian (Pasal 14)
Koordinator SPBE wajib memberikan dukungan pengoperasian dengan meningkatkan kapasitas:
* **Sumber Daya Manusia (SDM)**: Wajib memiliki kompetensi di bidang **keamanan infrastruktur TIK** dan **keamanan aplikasi**. Dipenuhi melalui pelatihan/sertifikasi kompetensi dan bimbingan teknis standar Keamanan SPBE.
* **Anggaran Keamanan SPBE**: Disusun berdasarkan perencanaan program kerja yang telah ditetapkan.

### 3.5 Evaluasi Kinerja (Pasal 15)
* Evaluasi kinerja dilaksanakan oleh Koordinator SPBE terhadap pelaksanaan Keamanan SPBE **paling sedikit 1 (satu) kali dalam 1 (satu) tahun**.
* **Prosedur Evaluasi**:
  1. Mengidentifikasi area proses berisiko tinggi;
  2. Menetapkan Indikator Kinerja Utama (KPI) pada setiap area;
  3. Memformulasi pengukuran kuantitatif kinerja;
  4. Menganalisis efektivitas pelaksanaan keamanan; dan
  5. Mendukung serta merealisasikan program audit Keamanan SPBE.

### 3.6 Perbaikan Berkelanjutan (Pasal 16)
Pelaksana Teknis Keamanan SPBE menindaklanjuti hasil evaluasi kinerja dengan mengatasi permasalahan pelaksanaan keamanan dan melakukan perbaikan periodik (*Continual Improvement*).

---

## 4. Standar Teknis & Prosedur Keamanan SPBE (BAB III - Pasal 17 s/d 35)

Setiap Instansi Pusat dan Pemerintah Daerah **wajib menerapkan standar teknis dan prosedur keamanan** pada 5 objek domain utama:

```
┌────────────────────────────────────────────────────────────────────────┐
│               5 DOMAIN STANDAR TEKNIS KEAMANAN SPBE                    │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Data & Informasi  2. Aplikasi SPBE   3. Sistem Penghubung Layanan   │
│ 4. Jaringan Intra    5. Pusat Data Nasional (PDN)                      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Domain 1: Keamanan Data dan Informasi (Pasal 19 s/d 24)

### 5.1 5 Aspek Utama Keamanan Data (Pasal 19)
Setiap pengolahan data dan informasi SPBE wajib memenuhi 5 aspek perlindungan:

| Aspek | Definisi | Prosedur Pemenuhan Baku |
| :--- | :--- | :--- |
| **Kerahasiaan** (*Confidentiality*) | Perlindungan terhadap pengungkapan data kepada pihak tak berwenang (Pasal 20) | 1. Penetapan klasifikasi informasi.<br>2. Penerapan enkripsi sistem kriptografi.<br>3. Pembatasan hak akses sesuai kewenangan dan kebijakan. |
| **Keaslian** (*Authenticity*) | Penjaminan keaslian sumber data dan identitas pengirim (Pasal 21) | 1. Penyediaan mekanisme verifikasi.<br>2. Penyediaan mekanisme validasi.<br>3. Penerapan sistem *hash function*. |
| **Keutuhan** (*Integrity*) | Penjaminan data tidak diubah, dirusak, atau dimanipulasi tanpa izin (Pasal 22) | 1. Penerapan sistem pendeteksian modifikasi (*tamper detection*).<br>2. Penerapan Tanda Tangan Elektronik (TTE) tersertifikasi. |
| **Kenirsangkalan** (*Non-repudiation*) | Pencegahan penolakan atas tindakan/transaksi elektronik yang telah dilakukan (Pasal 23) | 1. Penerapan TTE tersertifikasi.<br>2. Penjaminan oleh Penyelenggara Sertifikasi Elektronik (PSrE) melalui Sertifikat Elektronik. |
| **Ketersediaan** (*Availability*) | Penjaminan data dan informasi dapat diakses saat dibutuhkan (Pasal 24) | 1. Penerapan sistem pencadangan berkala (*regular backup*).<br>2. Perencanaan jaminan aksesibiltas data berkesinambungan.<br>3. Penerapan sistem pemulihan (*disaster recovery system*). |

---

## 6. Domain 2: Keamanan Aplikasi SPBE (Pasal 25 s/d 29)

Aplikasi SPBE mencakup **Aplikasi Berbasis Web** dan **Aplikasi Berbasis Mobile**. Pengujian keamanan wajib dilakukan secara periodik melalui identifikasi baseline minimum, pengkodean aman (*safe coding*), pemindaian otomatis, pengujian penetrasi (*penetration testing*), dan *threat modeling* sepanjang siklus pengembangan aplikasi (SDLC).

### 6.1 Standar Keamanan Aplikasi Berbasis Web (13 Fungsi Keamanan - Pasal 26 & 27)

#### 1. Autentikasi (Pasal 27 ayat 1)
* Menggunakan manajemen kata sandi untuk autentikasi.
* Verifikasi kata sandi wajib dilakukan pada sisi server (*server-side verification*).
* Mengatur panjang minimum, kombinasi karakter (huruf kapital, angka, simbol), dan masa berlaku kata sandi.
* Membatasi jumlah maksimum kesalahan percobaan login (*account lockout*).
* Menyediakan mekanisme pemulihan kata sandi yang aman.
* Menjaga kerahasiaan penyimpanan kata sandi menggunakan enkripsi/hashing kriptografi aman (misal *salted bcrypt/PBKDF2*).
* Menggunakan saluran komunikasi terenkripsi (HTTPS/TLS) untuk seluruh proses autentikasi.

#### 2. Manajemen Sesi (Pasal 27 ayat 2)
* Menggunakan pengendali sesi (*session controller*) dari kerangka kerja (*framework*) teruji.
* Memastikan pembuatan token sesi memiliki acak kriptografi tinggi.
* Mengatur batas waktu ketidakaktifan sesi (*session timeout*) dan waktu kedaluwarsa mutlak.
* Melakukan validasi dan pencantuman *Session ID* secara aman.
* Melindungi lokasi penyimpanan dan pengiriman token sesi terautentikasi (menggunakan flag `HttpOnly`, `Secure`, `SameSite`).
* Melindungi dari duplikasi sesi dan menerapkan mekanisme persetujuan pengguna.

#### 3. Kontrol Akses (Pasal 27 ayat 3)
* Menetapkan otorisasi berbasis peran (*Role-Based Access Control* / RBAC).
* Menerapkan mekanisme proteksi serangan otomatis (CAPTCHA, *rate-limiting*) pada pemanggilan fungsi berkali-kali.
* Mengamankan dan mengisolasi antarmuka pengelola (*administrator interface*).
* Memverifikasi kebenaran token otorisasi saat mengakses data dan informasi yang dikecualikan (sensitif).

#### 4. Validasi Input (Pasal 27 ayat 4)
* Wajib menerapkan fungsi validasi input pada sisi server (*server-side validation*).
* Menerapkan mekanisme penolakan tegas (*fail closed*) jika terjadi kesalahan validasi.
* Memastikan lingkungan eksekusi (*runtime environment*) kebal dari serangan manipulasi input.
* Menerapkan strategi validasi positif (*allowlisting*).
* Melakukan penyaringan (*sanitization*) pada seluruh data dari sumber tidak terpercaya.
* Melakukan perlindungan terhadap eksekusi konten skrip (*Cross-Site Scripting* / XSS).
* Melakukan perlindungan dari serangan injeksi basis data (*SQL Injection* via *parameterized queries/ORM*).

#### 5. Kriptografi pada Verifikasi Statis (Pasal 27 ayat 5)
* Menggunakan algoritma, modul, protokol, dan kunci kriptografi sesuai ketentuan perundang-undangan.
* Melakukan autentikasi data yang dienkripsi (*Authenticated Encryption*, misal AES-GCM).
* Menerapkan siklus manajemen kunci kriptografi (pembuatan, distribusi, penyimpanan, rotasi, pemusnahan).
* Menggunakan *Cryptographically Secure Pseudo-Random Number Generator* (CSPRNG).

#### 6. Penanganan Eror & Pencatatan Log (Pasal 27 ayat 6)
* Pesan eror publik tidak boleh membocorkan struktur internal sistem, *stack trace*, atau informasi sensitif.
* Menggunakan penanganan pengecualian (*exception handling*) terstruktur untuk seluruh eror.
* **Dilarang mencantumkan informasi yang dikecualikan/sensitif (kredensial, PII, kunci) dalam log**.
* Menetapkan cakupan log yang memadai untuk kebutuhan forensik dan investigasi insiden siber.
* Melindungi berkas log dari akses, modifikasi, atau penghapusan tidak sah.
* Melakukan enkripsi log untuk mencegah serangan *Log Injection*.
* Melakukan sinkronisasi waktu seluruh server menggunakan Network Time Protocol (NTP).

#### 7. Proteksi Data (Pasal 27 ayat 7)
* Identifikasi dan pencadangan terenkripsi untuk informasi sensitif.
* Proteksi data sementara (*temporary cache/storage*) dari akses tidak sah.
* Pengontrolan pertukaran, penghapusan, dan pengauditan data sensitif.
* Membatasi parameter input dan memastikan penyimpanan data secara aman (*storage encryption*).
* Menyediakan fitur hapus dan ekspor data sesuai hak subjek data.
* Menerapkan pembersihan memori (*memory wiping*) setelah data sensitif tidak lagi digunakan.

#### 8. Keamanan Komunikasi (Pasal 27 ayat 8)
* Wajib menggunakan komunikasi terenkripsi (TLS 1.2/1.3) untuk seluruh lalu lintas data.
* Mengonfigurasi koneksi aman pada sisi pengguna dan server.
* Menggunakan *cipher suite* teruji dan menonaktifkan protokol kriptografi yang usang (SSLv3, TLS 1.0, TLS 1.1).
* Aktivasi sertifikat elektronik yang diterbitkan oleh Penyelenggara Sertifikasi Elektronik (PSrE) resmi.

#### 9. Pengendalian Kode Berbahaya (Pasal 27 ayat 9)
* Melakukan analisis kode sumber (*Static Application Security Testing* / SAST & *Dynamic Testing* / DAST).
* Memastikan kode sumber dan komponen/pustaka pihak ketiga (*third-party dependencies*) bebas dari malware, *backdoor*, atau kerentanan (*CVE scanning*).
* Mengatur proteksi integritas aplikasi dan verifikasi TTE pada kode (*code signing*).
* Membatasi izin akses fitur atau sensor perangkat yang berdampak pada privasi.
* Menyediakan mekanisme pembaruan aplikasi yang aman (*secure update*).

#### 10. Logika Bisnis (Pasal 27 ayat 10)
* Memproses alur logika bisnis dalam urutan langkah dan kurun waktu yang realistis.
* Menerapkan batasan (*boundary checks*) dan validasi ketat pada aturan bisnis.
* Memantau aktivitas anomali atau pola penggunaan tidak wajar.
* Menerapkan kontrol anti-otomatisasi (*anti-bot protection*).
* Memberikan peringatan dini (*alerting*) saat terdeteksi serangan otomatisasi.

#### 11. Keamanan Pengelolaan Berkas / File (Pasal 27 ayat 11)
* Mengatur batas kuota jumlah dan ukuran file yang diunggah per pengguna.
* Melakukan validasi file berdasarkan tipe konten aktual (*MIME-type / magic bytes*), bukan sekadar ekstensi file.
* Melakukan pembersihan metadata berkas (seperti lokasi GPS pada EXIF foto).
* Wajib melakukan pemindaian antivirus/malware terhadap berkas dari sumber luar.
* Mengonfigurasi server web agar tidak mengeksekusi file yang diunggah di direktori penyimpanan.

#### 12. Keamanan API dan Web Service (Pasal 27 ayat 12)
* Konfigurasi layanan web terisolasi dan aman.
* Memastikan Uniform Resource Identifier (URI) API tidak memaparkan informasi sensitif.
* Keputusan otorisasi wajib diverifikasi di sisi server untuk setiap pemanggilan API.
* Menerapkan RESTful HTTP methods yang sesuai hanya untuk input yang valid.
* Menggunakan validasi skema (JSON/XML Schema) sebelum memproses payload API.
* Menerapkan proteksi terhadap serangan *Cross-Site Request Forgery* (CSRF) dan kontrol anti-otomatisasi.

#### 13. Keamanan Konfigurasi (Pasal 27 ayat 13)
* *Hardening* konfigurasi server aplikasi dan kerangka kerja berdasar *security benchmark* resmi.
* Mengendalikan dan mendokumentasikan seluruh konfigurasi serta dependensi aplikasi.
* Menonaktifkan dan menghapus fitur default, modul sampel, dokumentasi bawaan, dan akun pengujian.
* Memvalidasi integritas aset jika aplikasi memuat aset dari domain eksternal (menggunakan *Subresource Integrity* / SRI).
* Mengonfigurasi HTTP Security Headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options).

---

### 6.2 Standar Keamanan Aplikasi Berbasis Mobile (7 Fungsi Keamanan - Pasal 28 & 29)

```
┌────────────────────────────────────────────────────────────────────────┐
│               7 PILAR KEAMANAN APLIKASI MOBILE SPBE                    │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Storage & Privasi   2. Kriptografi       3. Autentikasi & Sesi     │
│ 4. Komunikasi Jaringan 5. Interaksi Platform 6. Kualitas Kode & Build  │
│ 7. Ketahanan Aplikasi (Resilience / Anti-Tampering)                    │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Penyimpanan Data dan Privasi (Pasal 29 ayat 1)**:
   * Data sensitif wajib disimpan **hanya di fasilitas penyimpanan kredensial aman sistem operasi** (*Android Keystore* / *iOS Keychain*).
   * Membatasi pertukaran data sensitif dengan pihak ketiga.
   * Menonaktifkan *cache* papan ketik (*keyboard cache*) pada kolom input sensitif.
   * Melindungi data sensitif dalam komunikasi antar-proses (*Inter-Process Communication* / IPC).
   * Melindungi tampilan data sensitif pada antarmuka pengguna (mencegah *screenshot* / *task switcher preview*).
2. **Kriptografi Mobile (Pasal 29 ayat 2)**:
   * **Dilarang keras menggunakan kunci simetris yang tertulis langsung dalam kode (*hardcoded keys*)**.
   * Mengimplementasikan algoritma kriptografi standar yang teruji.
   * Menghindari algoritma atau protokol kriptografi yang usang (DES, RC4, MD5, SHA1).
   * Menghindari penggunaan kunci kriptografi yang sama untuk fungsi berbeda.
   * Menggunakan pembangkit angka acak kriptografi aman (CSPRNG).
3. **Autentikasi & Manajemen Sesi Mobile (Pasal 29 ayat 3)**:
   * Menerapkan autentikasi pada *remote endpoint* (server backend).
   * Menggunakan pengenal sesi acak tanpa mengirim kredensial mentah pada sesi *stateful*.
   * Memastikan token autentikasi *stateless* (JWT) ditandatangani menggunakan algoritma aman (misal RS256/ES256).
   * Server wajib memutus dan membatalkan sesi (*session revocation*) saat pengguna *logout*.
   * Menerapkan pembatasan percobaan login dan waktu kadaluwarsa token di server.
4. **Komunikasi Jaringan Mobile (Pasal 29 ayat 4)**:
   * Menerapkan protokol TLS/SSL versi terkini secara konsisten di seluruh koneksi.
   * Melakukan verifikasi sertifikat server secara ketat (*Certificate Pinning* / SSL Pinning).
5. **Interaksi Platform Mobile (Pasal 29 ayat 5)**:
   * Menerapkan *Principle of Least Privilege* pada permintaan izin akses hak perangkat/sensor (kamera, lokasi, kontak).
   * Melakukan validasi masukan dari sumber IPC dan *Custom URL Schemes*.
   * Mencegah fungsionalitas sensitif dipanggil via *Custom URL Scheme*.
   * Menonaktifkan eksekusi JavaScript pada *WebView* jika tidak diperlukan.
   * Menggunakan protokol HTTPS pada seluruh muatan *WebView*.
   * Mengimplementasikan API serialisasi data yang aman.
6. **Kualitas Kode dan Pengaturan Build (Pasal 29 ayat 6)**:
   * Aplikasi wajib ditandatangani dengan sertifikat digital rilis yang valid.
   * Memastikan aplikasi dikompilasi dalam mode *Release* (bukan *Debug*).
   * Menonaktifkan dan menghapus *debugging symbols*, kode pengujian, dan pustaka *developer tools*.
   * Mengidentifikasi dan menutup kerentanan pada komponen pihak ketiga.
   * Mengaktifkan fitur perlindungan biner OS (ASLR, DEP/NX, Stack Canaries).
7. **Ketahanan Aplikasi / Resilience (Pasal 29 ayat 7)**:
   * Mendeteksi dan merespons modifikasi biner aplikasi yang tidak sah (*tampering detection*).
   * **Mencegah aplikasi berjalan pada perangkat yang di-root atau di-jailbreak**.
   * Mendeteksi dan merespons keberadaan *debugger* atau alat analisis dinamis (anti-debugging).
   * Mendeteksi dan merespons keberadaan kerangka kerja *reverse engineering* (seperti Frida, Xposed).
   * Mencegah aplikasi berjalan di dalam lingkungan *emulator* atau simulator yang tidak tepercaya.
   * Mendeteksi perubahan kode dan data di ruang memori *runtime*.
   * Menerapkan *Device Binding* menggunakan atribut unik perangkat yang aman.
   * Melindungi seluruh berkas aset dan pustaka (*libraries*) aplikasi.
   * **Menerapkan teknik pengacakan kode (*obfuscation*)** pada kode biner/bytecode.

---

## 7. Domain 3: Keamanan Sistem Penghubung Layanan (Pasal 30 & 31)

Sistem Penghubung Layanan SPBE berfungsi sebagai integrasi pertukaran data antar-layanan SPBE.

### 7.1 5 Fungsi Keamanan Integrasi
1. **Keamanan Interoperabilitas Data & Informasi (Pasal 31 ayat 1)**:
   * Menerapkan TTE tersertifikasi untuk mengamankan pertukaran dokumen dan surat elektronik.
   * Menerapkan enkripsi data pada muatan pertukaran.
   * Menjamin ketersediaan data sesuai otorisasi.
   * Menerapkan *hash function* pada berkas pertukaran untuk menjamin integritas.
2. **Kontrol Sistem Integrasi (Pasal 31 ayat 2)**:
   * Menggunakan TLS 1.2/1.3 untuk saluran pengiriman data.
   * Menerapkan IPsec untuk mengamankan transmisi jaringan TCP/IP antar-instansi.
   * Menerapkan proteksi terhadap serangan *Distributed Denial of Service* (DDoS).
   * Menerapkan autentikasi saling percaya (*mutual TLS / mTLS* atau API Key) antar-sistem SPBE terhubung.
   * Pembatasan akses berdasar otorisasi, validasi input, dan penanganan log terintegrasi.
   * Memasang pemindai antivirus untuk memeriksa berkas pertukaran data.
   * **Menetapkan Perjanjian Tingkat Layanan (SLA) ketersediaan sistem integrasi minimal 95%**.
3. **Kontrol Perangkat Integrator (Pasal 31 ayat 3)**:
   * Sistem operasi dan perangkat lunak integrator wajib diperbarui dengan *security patches* terbaru.
   * Menginstal antivirus dan anti-spyware terbarui.
   * Mengaktifkan *firewall* dan *Host-based Intrusion Detection Systems* (HIDS).
   * Mencegah instalasi perangkat lunak tak terverifikasi dan memblokir akses situs berbahaya.
   * Mengaktifkan sistem pencadangan dan pemulihan (*recovery & restore*) otomatis.
4. **Keamanan API dan Web Service Integrasi (Pasal 31 ayat 4)**:
   * Menerapkan enkripsi SSL/TLS antara pengirim dan penerima API.
   * Menerapkan protokol **OAuth 2.0 / 2.1 versi terkini** untuk jembatan otorisasi.
   * Menerapkan RESTful method validation, proteksi CSRF berbasis *cookie*, dan validasi parameter API.
5. **Keamanan Migrasi Data (Pasal 31 ayat 5)**:
   * Migrasi data wajib dilakukan secara bertahap dan terprogram oleh sistem.
   * Basis data lama wajib dipertahankan (*dual run*) hingga sistem basis data baru berfungsi normal penuh.
   * Mendokumentasikan format struktur basis data lama secara terperinci.
   * Melakukan *full backup* seluruh data sebelum eksekusi migrasi.
   * Menerapkan enkripsi pada proses penyimpanan dan ekstraksi migrasi data.
   * Melakukan validasi dan rekonsiliasi data setelah migrasi selesai.

---

## 8. Domain 4: Keamanan Jaringan Intra (Pasal 32 & 33)

Berlaku untuk **Jaringan Intra Pemerintah** dan **Jaringan Intra Instansi Pusat / Pemda**.

### 8.1 6 Kontrol Keamanan Jaringan

```
┌────────────────────────────────────────────────────────────────────────┐
│                6 KONTROL KEAMANAN JARINGAN INTRA                       │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Administrasi Jaringan   2. Kontrol Akses & Autentikasi              │
│ 3. Perangkat & App Keamanan 4. Keamanan Gateway                        │
│ 5. Keamanan Access Point   6. Konfigurasi Access Point Nirkabel        │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Administrasi Keamanan Jaringan Intra (Pasal 33 ayat 1)**:
   * Menyusun dan mengevaluasi dokumen arsitektur Jaringan Intra secara periodik.
   * Menginventarisasi seluruh aset infrastruktur jaringan (sakelar, perute, tembok api).
   * Menetapkan SOP pemeliharaan keamanan jaringan dan membuat laporan pengawasan periodik.
2. **Kontrol Akses dan Autentikasi Jaringan (Pasal 33 ayat 2)**:
   * Menempatkan perangkat penyedia layanan jaringan pada zona terisolasi / terpisah (DMZ / VLAN).
   * Menggunakan autentikasi terpusat (802.1X / RADIUS / TACACS+) untuk akses jaringan.
   * Mematikan atau membatasi protokol, *port*, dan layanan yang tidak digunakan (*unused ports shutdown*).
   * Menerapkan penyaringan tautan (*URL filtering*) dan memblokir situs berbahaya.
   * Menerapkan sistem *Honeypot* untuk menganalisis karakteristik serangan.
   * Wajib menggunakan Virtual Private Network (VPN) terenkripsi untuk saluran komunikasi luar.
   * Hak akses administrator jaringan dibatasi secara ketat.
   * Menerapkan *server perantara* (bastion host / jump host) saat administrator mengakses server database untuk pemeliharaan.
3. **Perangkat dan Aplikasi Keamanan Jaringan (Pasal 33 ayat 3)**:
   * Menggunakan perangkat **Security Information and Event Management (SIEM)** untuk *network logging & monitoring*.
   * Menerapkan pemindaian kerentanan jaringan terintegrasi.
   * Memasang perangkat *Firewall*, *Intrusion Detection System* (IDS), dan *Intrusion Prevention System* (IPS).
   * Menerapkan kontrol *patching* teratur pada seluruh perangkat jaringan dan server.
   * Memasang *Web Application Firewall* (WAF) dan *Load Balancer* untuk menjamin ketersediaan (High Availability).
   * Mengunduh perangkat lunak melalui *Enterprise Software Distribution System* (ESDS) resmi.
4. **Kontrol Keamanan Gateway (Pasal 33 ayat 4)**:
   * Menerapkan *Content Filtering* dan *Deep Packet Inspection* (DPI).
   * Mengamankan fitur akses jarak jauh (*remote management*) pada perangkat gateway.
   * **Dilarang menghubungkan gateway Jaringan Intra secara langsung ke jaringan publik tanpa lapisan pengaman**.
   * Melakukan manajemen lalu lintas data (*traffic shaping / QoS*) dan memastikan *port* tidak terbuka secara default.
5. **Kontrol Keamanan Access Point Nirkabel / Wi-Fi (Pasal 33 ayat 5)**:
   * Menerapkan protokol keamanan WPA2-Enterprise / WPA3 dan enkripsi terkini.
   * Menerapkan penyaringan alamat MAC (*MAC Address Filtering*).
   * Menerapkan *Service Set Identifier* (SSID) terpisah untuk operasional dan tamu.
   * Membatasi daya pancar sinyal radio dan jumlah pengguna terhubung.
   * Menerapkan deteksi dan pencegahan Wi-Fi tidak sah (*Rogue Access Point detection*).
   * Melakukan *firmware patching* pada perangkat nirkabel secara rutin.
6. **Kontrol Konfigurasi Access Point (Pasal 33 ayat 6)**:
   * Menggunakan kata sandi administrator yang kuat.
   * Menggunakan protokol AAA (Authentication, Authorization, Accounting) via RADIUS/TACACS+.
   * Fitur akses konfigurasi jarak jauh hanya boleh aktif saat kondisi darurat dengan pengamanan ketat.
   * Melakukan isolasi jaringan area lokal nirkabel (*WLAN client isolation*).
   * Menonaktifkan antarmuka, layanan, dan aplikasi nirkabel yang tidak digunakan.

---

## 9. Domain 5: Keamanan Pusat Data Nasional (PDN) (Pasal 34 & 35)

### 9.1 Keamanan Fisik dan Manajemen (Pasal 35 ayat 1)
Persyaratan keamanan fisik, lingkungan, dan pengelolaan Pusat Data Nasional wajib memenuhi standar teknis nasional yang berlaku (**Standar Nasional Indonesia / SNI terkait Pusat Data**, seperti SNI ISO/IEC 27001 dan SNI 8799).

### 9.2 Persyaratan Koneksi Perangkat ke PDN (Pasal 35 ayat 2)
1. **Keamanan Perangkat**: Memastikan seluruh perangkat yang terkoneksi ke infrastruktur PDN telah lolos pengujian keamanan.
2. **Pemutusan Akses**: Memutus secara otomatis akses fisik atau logis dari perangkat yang tidak terotorisasi.
3. **Larangan Remote Root/Admin**: **Akses tingkat administrator ke server dan perangkat jaringan utama DILARANG dilakukan secara remote** (wajib melalui konsol lokal atau ruang kontrol terisolasi terproteksi).
4. **Pembatasan Personel**: Hanya personel berwenang yang diizinkan mengoperasikan komputer di area PDN.
5. **Pencadangan Berkala**: Melakukan *backup* informasi dan perangkat lunak di PDN secara berkala dan teruji.
6. **Bebas Malware**: Memastikan seluruh perangkat komputer PDN terbebas dari virus dan malware.
7. **Kontrol Media Lepas-Pasang**: Membatasi penggunaan *removable media* (USB flash disk, harddisk eksternal) di area PDN. Pengaktifan *port* USB wajib mendapatkan izin tertulis dari pejabat berwenang.
8. **Identitas Jaringan Baku**: Setiap perangkat yang terhubung ke PDN wajib menggunakan alamat IP (*IP Address*) dan *Hostname* yang telah ditentukan secara resmi.
9. **Bastion Host Pemeliharaan**: Wajib menggunakan server perantara (*bastion host*) saat administrator/client mengakses server basis data untuk keperluan pemeliharaan.

---

## 10. Ketentuan Penutup (BAB IV - Pasal 36)

* **Keberlakuan**: Peraturan BSSN Nomor 4 Tahun 2021 mulai berlaku pada tanggal diundangkan, yaitu **21 Mei 2021**.
* **Pengundangan**: Diundangkan dalam Berita Negara Republik Indonesia Tahun 2021 Nomor 541 oleh Direktur Jenderal Peraturan Perundang-undangan Kementerian Hukum dan Hak Asasi Manusia Republik Indonesia.

---

## 11. Matriks Kepatuhan Kebijakan Keamanan SPBE (Compliance Audit Checklist)

Gunakan matriks ini untuk mengaudit tingkat kepatuhan sistem elektronik dan organisasi terhadap Peraturan BSSN No. 4 Tahun 2021:

| Domain | Item Pemeriksaan Utama | Acuan Regulasi | Status Kepatuhan |
| :--- | :--- | :--- | :--- |
| **Tata Kelola** | Penetapan Koordinator SPBE (Sekretaris Instansi/Sekda) & Pelaksana Teknis Eselon II/III | Pasal 5 - 7 | [ ] Ya [ ] Tidak |
| **Manajemen Risiko** | Dokumen Penetapan Ruang Lingkup, Penilaian Kerentanan, & Register Risiko | Pasal 4, 8, 10 | [ ] Ya [ ] Tidak |
| **SDM & Budget** | Program Pelatihan/Sertifikasi Keamanan TIK & Alokasi Anggaran Keamanan SPBE | Pasal 14 | [ ] Ya [ ] Tidak |
| **Evaluasi Kinerja** | Laporan Evaluasi Kinerja Keamanan SPBE tahunan (minimal 1x setahun) | Pasal 15 | [ ] Ya [ ] Tidak |
| **Data & Informasi** | Penerapan Klasifikasi Data, Kriptografi/Enkripsi, & TTE Tersertifikasi | Pasal 19 - 24 | [ ] Ya [ ] Tidak |
| **Aplikasi Web** | Pengujian Keamanan (Pentest/SAST), Server-side Validation, HTTPS/TLS, Hardening | Pasal 25 - 27 | [ ] Ya [ ] Tidak |
| **Aplikasi Mobile** | Secure Credential Storage, Anti-Root/Jailbreak, SSL Pinning, Obfuscation, Anti-Debug | Pasal 28 - 29 | [ ] Ya [ ] Tidak |
| **Penghubung Layanan** | Mutual TLS / mTLS, OAuth 2.0/2.1, SLA minimal 95%, Encrypted Backup Migrasi Data | Pasal 30 - 31 | [ ] Ya [ ] Tidak |
| **Jaringan Intra** | SIEM Network Logging, DMZ/VLAN Segmentation, WAF, IPS/IDS, 802.1X/RADIUS | Pasal 32 - 33 | [ ] Ya [ ] Tidak |
| **Pusat Data (PDN)** | SNI Pusat Data, Larangan Remote Admin Langsung, USB Port Lock, Bastion Host DB | Pasal 34 - 35 | [ ] Ya [ ] Tidak |

