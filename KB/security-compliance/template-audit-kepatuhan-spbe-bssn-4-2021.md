# TEMPLAT PRAKTIS DOKUMEN FORM AUDIT / SELF-ASSESSMENT KEPATUHAN KEAMANAN SPBE
**Berdasarkan Peraturan BSSN Nomor 4 Tahun 2021 tentang Pedoman Manajemen Keamanan Informasi SPBE dan Standar Teknis dan Prosedur Keamanan SPBE**

---

## DOKUMEN KONTROL AUDIT

| Parameter Audit | Informasi Detail |
| :--- | :--- |
| **Nama Instansi** | [Kementerian / Lembaga / Pemerintah Daerah] |
| **Unit Kerja / Pemilik Aset** | [Nama Unit Kerja / Direktorat / Dinas] |
| **Nama Sistem / Aplikasi SPBE** | [Nama Aplikasi / Infrastruktur SPBE yang Diuji] |
| **Kategori SPBE** | [ ] Instansi Pusat | [ ] Pemerintah Daerah |
| **Tanggal Pelaksanaan Audit** | [Tanggal-Bulan-Tahun] |
| **Periode Evaluasi** | [Tahun Anggaran / Semester] |
| **Tim Auditor / Assessor** | 1. [Nama Auditor Utama & Sertifikasi]
2. [Nama Anggota Auditor]
3. [Nama Perwakilan BSSN / Auditor Eksternal] |
| **Penanggung Jawab (Koordinator SPBE)** | [Nama Sekretaris Instansi Pusat / Sekretaris Daerah] |
| **Pelaksana Teknis TIK** | [Nama Pejabat Pimpinan Tinggi Pratama Bidang Keamanan TIK] |
| **Pelaksana Teknis Aplikasi** | [Nama Pejabat Pimpinan Tinggi / Administrator Pemilik Aplikasi] |

---

## HIERARKI PENILAIAN & KRITERIA KEPATUHAN (SCORING SYSTEM)

Setiap kriteria uji dalam formulir ini dievaluasi berdasarkan skala kepatuhan kuantitatif dan kualitatif berikut:

| Kode Skala | Tingkat Kepatuhan | Bobot Nilai | Kriteria Evaluasi |
| :---: | :--- | :---: | :--- |
| **C** | **Compliant (Patuh)** | 100% | Prosedur dan kontrol teknis telah diterapkan sepenuhnya, terdokumentasi resmi, dan memiliki bukti uji (*artifact/evidence*) yang valid. |
| **PC** | **Partially Compliant (Patuh Sebagian)** | 50% | Kontrol telah diterapkan atau dirumuskan, namun belum mencakup seluruh komponen, dokumen belum disahkan, atau bukti pengujian belum konsisten. |
| **NC** | **Non-Compliant (Tidak Patuh)** | 0% | Kontrol teknis atau prosedur manajemen belum diterapkan sama sekali, atau ditemukan kerentanan kritis (*critical vulnerability*) yang membatalkan fungsi keamanan. |
| **NA** | **Not Applicable (Tidak Relevan)** | N/A | Parameter uji tidak berlaku untuk cakupan sistem yang diaudit (misal: pengujian aplikasi mobile pada sistem yang hanya berarsitektur web murni). |

### Rumus Perhitungan Tingkat Kepatuhan Keamanan SPBE:
$$	ext{Indeks Kepatuhan (\%)} = \left( rac{\sum 	ext{Bobot Nilai Kriteria Terpenuhi}}{	ext{Total Kriteria Evaluasi} - 	ext{Total Kriteria N/A}} ight) 	imes 100\%$$

**Kategori Predikat Kepatuhan SPBE:**
* **85% – 100%** : **Sangat Baik (Sangat Patuh)** – Memenuhi standar Peraturan BSSN No. 4/2021.
* **70% – 84.9%** : **Baik (Patuh dengan Catatan)** – Memerlukan perbaikan minor.
* **55% – 69.9%** : **Cukup (Rentan)** – Memerlukan tindakan korektif segera (*Corrective Action Plan*).
* **< 55%** : **Kurang (Sangat Rentan)** – Berisiko tinggi terhadap insiden siber nasional.

---

# BAGIAN I: AUDIT MANAJEMEN KEAMANAN INFORMASI SPBE (PASAL 3 - 16)

## 1. Penetapan Ruang Lingkup Keamanan SPBE (Pasal 4)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 4 ayat (1) s/d (5)*

| No | Parameter & Ketentuan Uji | Bukti Verifikasi (Evidence) | Skala (C/PC/NC/NA) | Catatan & Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 1.1 | Pimpinan Instansi Pusat / Kepala Daerah telah menetapkan dokumen ruang lingkup Keamanan SPBE secara resmi. [cite: 8] | SK Penetapan Scope / Dokumen Kebijakan SPBE | | |
| 1.2 | Penetapan ruang lingkup telah mendefinisikan **isu internal** keamanan informasi pada area prioritas: data & informasi, aplikasi, infrastruktur, dan kebijakan yang ada. [cite: 9] | Dokumen Analisis Isu Internal & Inventaris Aset | | |
| 1.3 | Penetapan ruang lingkup telah mendefinisikan **isu eksternal** keamanan informasi sesuai ketentuan peraturan perundang-undangan. [cite: 9, 10] | Dokumen Analisis Isu Eksternal / Identifikasi Hukum | | |

---

## 2. Penetapan Penanggung Jawab & Tata Kelola (Pasal 5 - 7)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 5 s/d 7*

| No | Parameter & Ketentuan Uji | Bukti Verifikasi (Evidence) | Skala (C/PC/NC/NA) | Catatan & Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 2.1 | Sekretaris Instansi Pusat / Sekretaris Daerah ditetapkan secara resmi sebagai **Koordinator SPBE** (Penanggung Jawab Keamanan SPBE). [cite: 10, 11] | SK Penunjukan Koordinator SPBE | | |
| 2.2 | Koordinator SPBE telah menetapkan **Pelaksana Teknis Keamanan SPBE** yang terdiri dari Pejabat Pimpinan Tinggi Pratama bidang Keamanan TIK dan Pejabat Pembawa Aplikasi. [cite: 11] | SK Pelaksana Teknis Keamanan SPBE | | |
| 2.3 | Pejabat Keamanan TIK melaksanakan tugas merumuskan, mengoordinasikan, menerapkan standar teknis, serta melaporkan manajemen keamanan kepada Koordinator SPBE. [cite: 12] | Laporan Berkala Manajemen Keamanan TIK | | |
| 2.4 | Pejabat Pembawa Aplikasi memastikan penerapan standar teknis aplikasi, keberlangsungan proses bisnis, serta memastikan pengadaan/pengembangan aplikasi oleh **pihak ketiga** memenuhi standar keamanan BSSN. [cite: 13] | Dokumen SLA Pihak Ketiga & Kontrak Kerja SPBE | | |

---

## 3. Perencanaan Program Kerja Keamanan SPBE (Pasal 8 - 13)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 8 s/d 13*

| No | Parameter & Ketentuan Uji | Bukti Verifikasi (Evidence) | Skala (C/PC/NC/NA) | Catatan & Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 3.1 | Pelaksana Teknis merumuskan program kerja Keamanan SPBE berbasis kategori risiko dan menetapkan target realisasinya. [cite: 14, 15] | Dokumen Program Kerja & Target Realisasi SPBE | | |
| 3.2 | **Edukasi Kesadaran Keamanan SPBE**: Pelaksanaan kegiatan sosialisasi dan pelatihan keamanan siber secara berkala kepada pegawai. [cite: 15, 16] | Absensi, Materi, & Laporan Sosialisasi/Pelatihan | | |
| 3.3 | **Penilaian Kerentanan (Vulnerability Assessment)**: Pelaksanaan inventarisasi aset SPBE, identifikasi kerentanan/ancaman, dan pengukuran tingkat risiko. [cite: 15, 16] | Laporan Inventaris Aset & Hasil Scan Kerentanan | | |
| 3.4 | **Peningkatan Keamanan SPBE**: Menerapkan standar teknis dan menguji fungsi keamanan (*security test/pentest*) pada aplikasi dan infrastruktur SPBE. [cite: 15, 17] | Laporan Hasil Pengujian Penetrasi (Pentest Report) | | |
| 3.5 | **Penanganan Insiden Keamanan SPBE**: Identifikasi sumber serangan, analisis insiden, prioritisasi dampak, dokumentasi bukti insiden, dan mitigasi risiko. [cite: 15, 18] | SOP Penanganan Insiden & Incident Log Book | | |
| 3.6 | **Audit Keamanan SPBE**: Pelaksanaan audit keamanan SPBE sesuai dengan ketentuan peraturan perundang-undangan. [cite: 15, 18] | Laporan Hasil Audit Keamanan SPBE | | |

---

## 4. Dukungan Pengoperasian, Evaluasi Kinerja, & Perbaikan (Pasal 14 - 16)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 14 s/d 16*

| No | Parameter & Ketentuan Uji | Bukti Verifikasi (Evidence) | Skala (C/PC/NC/NA) | Catatan & Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 4.1 | Koordinator SPBE meningkatkan kapasitas SDM Keamanan SPBE melalui pelatihan/sertifikasi kompetensi keamanan infrastruktur dan aplikasi serta bimtek. [cite: 18, 19] | Sertifikat Kompetensi SDM & Laporan Bimtek | | |
| 4.2 | Pengalokasian anggaran Keamanan SPBE yang memadai berdasarkan perencanaan program kerja yang telah ditetapkan. [cite: 19, 20] | Dokumen DPA / RKA Anggaran Keamanan TIK | | |
| 4.3 | Koordinator SPBE melakukan **Evaluasi Kinerja Keamanan SPBE** (penetapan KPI, analisis efektivitas kuantitatif) minimal **1 (satu) kali dalam 1 (satu) tahun**. [cite: 20, 21] | Dokumen Laporan Evaluasi Kinerja Tahunan SPBE | | |
| 4.4 | Pelaksana Teknis melakukan **Perbaikan Berkelanjutan (Continual Improvement)** sebagai tindak lanjut evaluasi kinerja secara periodik. [cite: 22] | Dokumen Rencana Action Plan & CAP Follow-up | | |

---

# BAGIAN II: AUDIT STANDAR TEKNIS DAN PROSEDUR KEAMANAN SPBE (PASAL 17 - 35)

## DOMAIN 1: KEAMANAN DATA DAN INFORMASI (PASAL 19 - 24)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 19 s/d 24*

| No | Kriteria Evaluasi & Prosedur Keamanan | Bukti Verifikasi | Skala (C/PC/NC/NA) | Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| **1.1** | **Aspek Kerahasiaan (Confidentiality)** [cite: 24] | | | |
| 1.1.1 | Penetapan klasifikasi informasi (Terbuka, Rahasia, Sangat Rahasia). [cite: 24] | SK Klasifikasi Informasi | | |
| 1.1.2 | Penerapan enkripsi data menggunakan sistem kriptografi yang aman. [cite: 24] | Konfigurasi Enkripsi DB/Storage | | |
| 1.1.3 | Pembatasan akses data sesuai kewenangan dan hak akses yang ditetapkan. [cite: 24, 25] | Matriks Hak Akses / RBAC | | |
| **1.2** | **Aspek Keaslian (Authenticity)** [cite: 25] | | | |
| 1.2.1 | Penyediaan mekanisme verifikasi dan validasi identitas data. [cite: 25] | Log Verifikasi / Auth Mechanism | | |
| 1.2.2 | Penerapan fungsi *hash* (*hash function*) untuk penjaminan keaslian. [cite: 25] | Implementasi SHA-256 / Hash Log | | |
| **1.3** | **Aspek Keutuhan (Integrity)** [cite: 25, 26] | | | |
| 1.3.1 | Penerapan mekanisme pendeteksian modifikasi data tak sah. [cite: 25] | File Integrity Monitoring (FIM) | | |
| 1.3.2 | Penerapan **Tanda Tangan Elektronik (TTE) Tersertifikasi** pada dokumen/data SPBE. [cite: 26] | Sertifikat Elektronik BSrE / TTE | | |
| **1.4** | **Aspek Kenirsangkalan (Non-Repudiation)** [cite: 26] | | | |
| 1.4.1 | Penerapan TTE Tersertifikasi yang dijamin oleh Penyelenggara Sertifikasi Elektronik (PSrE). [cite: 26] | Audit Trail TTE / BSrE Validation | | |
| **1.5** | **Aspek Ketersediaan (Availability)** [cite: 26, 27] | | | |
| 1.5.1 | Penerapan sistem pencadangan (*backup*) data secara berkala dan teruji. [cite: 26] | Jadwal & Log Restorasi Backup | | |
| 1.5.2 | Perencanaan dan penerapan sistem pemulihan bencana (*Disaster Recovery*). [cite: 26, 27] | Dokumen Disaster Recovery Plan (DRP) | | |

---

## DOMAIN 2A: KEAMANAN APLIKASI SPBE BERBASIS WEB (PASAL 25 - 27)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 25 s/d 27 (13 Fungsi Keamanan)*

| No | Fungsi Keamanan Aplikasi Web | Prosedur Uji Teknis Wajib | Skala (C/PC/NC/NA) | Hasil Scan / Penilaian |
| :---: | :--- | :--- | :---: | :--- |
| 2.1 | **Autentikasi** [cite: 29, 30] | Password management, verifikasi *server-side*, kombinasi kompleksitas & masa berlaku kata sandi, batas *failed login*, mekanisme pemulihan aman, kriptografi kata sandi, dan jalur terenkripsi. [cite: 29, 30] | | |
| 2.2 | **Manajemen Sesi** [cite: 31] | Pengendali sesi bawaan *framework*, acak & uniknya token sesi, batas *session timeout*, pelindungan token dari duplikasi & hijacking. [cite: 31] | | |
| 2.3 | **Persyaratan Kontrol Akses** [cite: 32] | Otorisasi *Role-Based Access Control* (RBAC), batas serangan otomatis pada akses bersamaan, pengamanan antarmuka admin, dan verifikasi token data terisolasi. [cite: 32] | | |
| 2.4 | **Validasi Input** [cite: 33, 34] | Validasi *server-side*, penolakan input eror, validasi positif (*allowlist*), filter data tidak dipercaya, pelindungan dari skrip berbahaya (XSS) dan **injeksi basis data (SQLi)**. [cite: 33, 34] | | |
| 2.5 | **Kriptografi Verifikasi Statis** [cite: 34] | Algoritma & modul standar perundang-undangan, autentikasi data terenkripsi, manajemen kunci kriptografi, dan *random number generator*. [cite: 34] | | |
| 2.6 | **Penanganan Eror & Pencatatan Log** [cite: 35, 36] | Pesan eror generik (tanpa kebocoran info sensitif), pencegahan unhandled exception, **pencatatan log bebas dari kredensial/PII**, proteksi integritas log, enkripsi log, dan sinkronisasi waktu (NTP). [cite: 35, 36] | | |
| 2.7 | **Proteksi Data** [cite: 36, 37] | Pelindungan data sementara dalam memori/aplikasi, pembersihan memori (*memory wipe*) setelah tidak digunakan, penetapan metode ekspor/penghapusan data aman. [cite: 36, 37] | | |
| 2.8 | **Keamanan Komunikasi** [cite: 37, 38] | Enkripsi jalur komunikasi (HTTPS/TLS versi terkini), pembatasan koneksi masuk/keluar, dan penggunaan sertifikat elektronik resmi. [cite: 37, 38] | | |
| 2.9 | **Pengendalian Kode Berbahaya** [cite: 38, 39] | Analisis kode sumber (*Static Code Analysis*), bebas dari *backdoor/malware*, proteksi integritas kode, dan prosedur pembaruan (*patching*) aman. [cite: 38, 39] | | |
| 2.10 | **Logika Bisnis** [cite: 39, 40] | Pemrosesan langkah alur bisnis secara realistis, validasi batas alur bisnis, pemantauan aktivitas tidak biasa, serta sistem peringatan serangan otomatis (anti-automation). [cite: 39, 40] | | |
| 2.11 | **Keamanan Pengunggahan Berkas (File)** [cite: 40] | Batas jumlah & ukuran kuota unggah, validasi ekstensi & tipe konten (MIME-type check), analisis metadata, dan **pemindaian antivirus pada berkas unggahan**. [cite: 40] | | |
| 2.12 | **Keamanan API & Web Service** [cite: 41, 42] | Konfigurasi aman RESTful API, URI bebas dari celah kebocoran informasi, otorisasi token (OAuth 2.0/2.1), validasi skema input API, serta proteksi Anti-CSRF. [cite: 41, 42] | | |
| 2.13 | **Keamanan Konfigurasi Server** [cite: 42] | *Hardening* server sesuai *best practice*, penyembunyian dokumentasi/sampel bawaan (*default sample removal*), dan validasi integritas aset eksternal. [cite: 42] | | |

---

## DOMAIN 2B: KEAMANAN APLIKASI SPBE BERBASIS MOBILE (PASAL 28 - 29)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 28 s/d 29 (7 Fungsi Keamanan)*

| No | Fungsi Keamanan Mobile | Prosedur Uji Teknis Wajib | Skala (C/PC/NC/NA) | Hasil Uji / Penilaian |
| :---: | :--- | :--- | :---: | :--- |
| 2.14 | **Penyimpanan Data & Privasi** [cite: 43, 44] | Penyimpanan kredensial sensitif hanya pada fasilitas resmi OS (*Keystore/Keychain*), penonaktifan *keyboard cache* pada input sensitif, proteksi data IPC & UI. [cite: 43, 44] | | |
| 2.15 | **Kriptografi Mobile** [cite: 44, 45] | **Larangan penggunaan *hardcoded key***, larangan algoritma & protokol kriptografi obsolet, dan penggunaan generator kunci acak standar. [cite: 44, 45] | | |
| 2.16 | **Autentikasi & Sesi Remote** [cite: 45, 46] | Autentikasi pada *remote endpoint*, penggunaan token tersertifikasi aman (*stateless/JWT*), *session timeout*, dan *remote logout* yang memutus sesi server. [cite: 45, 46] | | |
| 2.17 | **Komunikasi Jaringan** [cite: 47] | Penerapan SSL/TLS versi terkini secara konsisten dan **penerapan *Certificate Pinning*** untuk memverifikasi *remote endpoint*. [cite: 47] | | |
| 2.18 | **Interaksi Platform** [cite: 47, 48] | Prinsip *least privilege* pada izin aplikasi, larangan penggunaan JavaScript pada WebView, penggunaan HTTPS pada WebView, dan pembatasan *custom URL scheme*. [cite: 47, 48] | | |
| 2.19 | **Kualitas Kode & Build** [cite: 48, 49] | Penandatanganan aplikasi (*code signing*) dengan sertifikat valid, aplikasi dikompilasi pada **mode Rilis (Release mode)**, serta pembersihan simbol *debugging*. [cite: 48, 49] | | |
| 2.20 | **Ketahanan (Anti-Tampering)** [cite: 49, 50] | **Pendeteksian & pencegahan berjalan pada perangkat Rooted/Jailbroken**, pendeteksian Debugger, pencegahan Emulator, *Device Binding*, dan **Penerapan *Obfuscation* kode**. [cite: 49, 50] | | |

---

## DOMAIN 3: KEAMANAN SISTEM PENGHUBUNG LAYANAN / SPL (PASAL 30 - 31)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 30 s/d 31*

| No | Parameter Uji Sistem Penghubung Layanan | Bukti Verifikasi | Skala (C/PC/NC/NA) | Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 3.1 | **Interoperabilitas Data**: Penerapan TTE Tersertifikasi pada pertukaran dokumen, enkripsi data, penjaminan ketersediaan data, dan penggunaan *hash function*. [cite: 51, 52] | Konfigurasi TTE & Hash Integrity | | |
| 3.2 | **Kontrol Sistem Integrasi**: Penerapan TLS versi terkini, IPsec pada jaringan TCP/IP, **sistem Anti-DDoS**, autentikasi antar Layanan SPBE, serta **SLA ketersediaan minimal 95%**. [cite: 52, 53, 54] | Laporan SLA & Konfigurasi Anti-DDoS | | |
| 3.3 | **Kontrol Perangkat Integrator**: Penggunaan OS & perangkat lunak dengan *security patch* terkini, pengaktifan Firewall & Host-based IDS/IPS, serta pemblokiran instalasi tak terverifikasi. [cite: 54, 55] | Status Patching & HIDS Config | | |
| 3.4 | **Keamanan API Integrasi**: Penerapan TLS pada transmisi API, penggunaan **protokol OAuth versi terkini**, validasi skema parameter API, serta proteksi Anti-CSRF pada cookie. [cite: 55, 56] | Konfigurasi OAuth 2.0 / API Gateway | | |
| 3.5 | **Keamanan Migrasi Data**: Pelaksanaan migrasi bertahap & terprogram, pertahanan basis data lama (*dual-run*) hingga sistem baru berfungsi normal, **pencadangan penuh sebelum migrasi**, dan validasi data. [cite: 56, 57] | Dokumen Plan & Log Migrasi Data | | |

---

## DOMAIN 4: KEAMANAN JARINGAN INTRA (PASAL 32 - 33)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 32 s/d 33*

| No | Parameter Uji Jaringan Intra | Bukti Verifikasi | Skala (C/PC/NC/NA) | Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 4.1 | **Administrasi Jaringan**: Dokumen arsitektur Jaringan Intra, inventarisasi aset infrastruktur jaringan, SOP pemeliharaan keamanan jaringan, dan laporan pengawasan periodik. [cite: 59, 60] | Dokumen Arsitektur & SOP Jaringan | | |
| 4.2 | **Kontrol Akses & Autentikasi**: Pemisahan zona infrastruktur (DMZ/VLAN), pematikan port/layanan tak terpakai, **penggunaan VPN terenkripsi untuk akses jarak jauh**, dan pembatasan wewenang admin. [cite: 60, 61] | Konfigurasi Router/Switch & VPN Log | | |
| 4.3 | **Server Perantara Database**: Penerapan **server perantara (*bastion host*)** saat *client/administrator* mengakses server database dalam rangka pemeliharaan. [cite: 61, 62] | Arsitektur Bastion Host / Proxy Log | | |
| 4.4 | **Perangkat & Aplikasi Keamanan**: Penggunaan **SIEM** (*network logging & monitoring*), Firewall, **IDS/IPS**, **Web Application Firewall (WAF)**, dan Load Balancer. [cite: 62, 63] | Dashboard SIEM, WAF, & IDS/IPS Log | | |
| 4.5 | **Kontrol Gateway Jaringan**: Penerapan *content filtering*, *packet inspection*, manajemen trafik gateway, serta memastikan port tidak terbuka secara *default*. [cite: 64] | Konfigurasi Gateway & Firewall Rules | | |
| 4.6 | **Keamanan Access Point Nirkabel (Wi-Fi)**: Penggunaan enkripsi Wi-Fi terkini (WPA3/WPA2-Enterprise), MAC Address filtering, SSID khusus, **pencegahan *Rogue AP* (AP tidak sah)**, dan *patching firmware* rutin. [cite: 65, 66] | Dashboard Controller Wi-Fi & WIDS Log | | |
| 4.7 | **Konfigurasi Wi-Fi**: Penggunaan kata sandi kuat, otorisasi AAA/RADIUS untuk manajemen admin, dan **isolasi/segmentasi Jaringan Area Lokal Nirkabel (WLAN)** dari jaringan utama. [cite: 66, 67] | Konfigurasi RADIUS & Segmentasi VLAN | | |

---

## DOMAIN 5: KEAMANAN PUSAT DATA NASIONAL / PDN (PASAL 34 - 35)
*Acuan: Peraturan BSSN No. 4 Tahun 2021 Pasal 34 s/d 35*

| No | Parameter Uji Keamanan PDN | Bukti Verifikasi | Skala (C/PC/NC/NA) | Temuan Audit |
| :---: | :--- | :--- | :---: | :--- |
| 5.1 | **Keamanan Fisik Pusat Data**: Pemenuhan persyaratan keamanan fisik dan manajemen Pusat Data sesuai dengan Standar Nasional Indonesia (SNI) terkait Pusat Data. [cite: 67] | Sertifikat SNI / Audit Fisik Data Center | | |
| 5.2 | **Pemutusan Akses Tak Terotorisasi**: Pemutusan akses fisik maupun logika secara langsung dari perangkat yang tidak terotorisasi. [cite: 68] | Network Access Control (NAC) Log | | |
| 5.3 | **Larangan Remote Root/Admin**: **Akses tingkat administrator ke server dan perangkat jaringan utama TIDAK BOLEH dilakukan secara *remote* langsung**. [cite: 68] | Kebijakan Akses Admin & Console Audit | | |
| 5.4 | **Personil Terotorisasi**: Memastikan hanya personil yang berwenang yang boleh menggunakan komputer di area Pusat Data. [cite: 68] | Access Log & Biometric/Keycard Data | | |
| 5.5 | **Pencadangan & Proteksi Malware**: Pencadangan informasi/perangkat lunak secara berkala dan memastikan seluruh perangkat terbebas dari virus/malware. [cite: 68, 69] | Log Backup & Status Antivirus Server | | |
| 5.6 | **Kontrol Removable Media**: Pembatasan akses penggunaan *removable media* dan **pengaktifan port USB harus mendapatkan izin dari personil berwenang**. [cite: 69] | Kebijakan USB Port Lock / EDR Config | | |
| 5.7 | **Pengolahan Alokasi IP & Hostname**: Setiap perangkat yang terkoneksi wajib menggunakan IP Address dan Hostname resmi yang telah ditentukan. [cite: 69] | IPAM (IP Address Management) Log | | |
| 5.8 | **Server Perantara Pemeliharaan DB**: Penerapan server perantara (*bastion host*) saat akses ke server database untuk pemeliharaan di area Pusat Data. [cite: 69, 70] | Log Bastion Host Data Center | | |

---

# BAGIAN III: REKAPITULASI HASIL AUDIT KEPATUHAN SPBE

### 1. Ringkasan Kuantitatif Skor Kepatuhan

| No | Domain Evaluasi SPBE | Total Parameter Uji | Jumlah (C) | Jumlah (PC) | Jumlah (NC) | Jumlah (NA) | Subtotal Skor Terpenuhi | Persentase Domain (%) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **I** | Manajemen Keamanan SPBE (Pasal 3-16) [cite: 7] | 17 | | | | | | % |
| **II-1** | Keamanan Data & Informasi (Pasal 19-24) [cite: 24] | 9 | | | | | | % |
| **II-2A**| Keamanan Aplikasi Web (Pasal 25-27) [cite: 27, 29] | 13 | | | | | | % |
| **II-2B**| Keamanan Aplikasi Mobile (Pasal 28-29) [cite: 43] | 7 | | | | | | % |
| **II-3** | Keamanan Penghubung Layanan (Pasal 30-31) [cite: 51] | 5 | | | | | | % |
| **II-4** | Keamanan Jaringan Intra (Pasal 32-33) [cite: 58] | 7 | | | | | | % |
| **II-5** | Keamanan Pusat Data / PDN (Pasal 34-35) [cite: 67] | 8 | | | | | | % |
| **TOTAL**| **SELURUH DOMAIN SPBE** | **66** | | | | | | **INDEKS TOTAL (%)** |

### 2. Predikat Hasil Audit Keamanan SPBE:
* [ ] **SANGAT BAIK / SANGAT PATUH (85% – 100%)**
* [ ] **BAIK / PATUH DENGAN CATATAN (70% – 84.9%)**
* [ ] **CUKUP / RENTAN (55% – 69.9%)**
* [ ] **KURANG / SANGAT RENTAN (< 55%)**

---

# BAGIAN IV: REGISTER TEMUAN AUDIT & RENCANA TINDAK KOREKTIF (CORRECTIVE ACTION PLAN)

Setiap parameter uji yang mendapat nilai **Partially Compliant (PC)** atau **Non-Compliant (NC)** wajib didaftarkan ke dalam tabel rencana perbaikan berikut:

| ID Temuan | Pasal Terkait | Rincian Kerentanan / Ketidaksesuaian | Tingkat Risiko (High/Med/Low) | Rencana Action Plan Perbaikan | Penanggung Jawab (PIC) | Target Selesai (Deadline) | Status Verification |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| **GAP-01** | Pasal 27(4) | Belum ada mekanisme validasi input anti-SQL Injection pada form pencarian. [cite: 33, 34] | **High** | Menerapkan Parameterized Query & Validasi Input Server-Side. | Lead Developer | 14 Hari | Open |
| **GAP-02** | Pasal 29(7) | Aplikasi mobile belum menerapkan fungsi *Anti-Jailbreak/Root detection*. [cite: 50] | **High** | Mengintegrasikan library root-detection & Obfuscation pada build Rilis. | Mobile Dev | 30 Hari | Open |
| **GAP-03** | Pasal 33(2) | Akses pemeliharaan ke database server belum melalui server perantara (*bastion host*). [cite: 61, 62] | **Medium** | Membangun Bastion Host & membatasi port 5432/3306 hanya dari Bastion Host. | Sysadmin / NetSec | 21 Hari | Open |
| **GAP-04** | Pasal 35(3) | Akses admin ke server utama masih bisa diakses secara *remote* langsung dari luar area. [cite: 68] | **High** | Mematikan akses remote SSH langsung ke core server dan mewajibkan physical console / VPN terisolasi. | Data Center Lead | 7 Hari | Open |

---

# BAGIAN V: HALAMAN PENGESAHAN AUDIT KEPATUHAN SPBE

Dokumen Audit Kepatuhan Keamanan SPBE ini disusun dan disahkan secara bersama oleh Tim Auditor dan Pejabat Penanggung Jawab Instansi untuk dipergunakan sebagaimana mestinya.

```
Dibuat di                : [Nama Kota]
Pada Tanggal             : [Tanggal-Bulan-Tahun]
```

### TIM AUDITOR / ASSESSOR:
| Peran Auditor | Nama Lengkap | Jabatan / Sertifikasi | Tanda Tangan |
| :--- | :--- | :--- | :---: |
| **Auditor Ketua** | [-----------------------------------] | Lead Cybersecurity Auditor | _______________ |
| **Auditor Anggota 1** | [-----------------------------------] | System & Network Auditor | _______________ |
| **Auditor Anggota 2** | [-----------------------------------] | Application Security Auditor | _______________ |

---

### PEJABAT PENANGGUNG JAWAB & PELAKSANA TEKNIS SPBE:

| Ditinjau & Disetujui Oleh: | Mengetahui & Disahkan Oleh: |
| :---: | :---: |
| **Pelaksana Teknis Keamanan TIK** | **Koordinator SPBE Instansi / Daerah** |
| | |
| | |
| **[____________________________________]** | **[____________________________________]** |
| NIP. [----------------------------------] | NIP. [----------------------------------] |
| Pejabat Pimpinan Tinggi Pratama Keamanan TIK | Sekretaris Instansi Pusat / Sekretaris Daerah |
