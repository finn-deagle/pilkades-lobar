# PILKADES LOBAR 2026
## PANDUAN PENGGUNA SISTEM / USER MANUAL
**Berdasarkan Standar IEEE Std 1063-2001 (*Software User Documentation*)**  
*Diselaraskan dengan IEEE/EIA 12207.1-1997*

---

**Versi Dokumen:** `v1.0.0`  
**Tanggal Penerbitan:** `2026-12-04`  
**Versi Perangkat Lunak:** `v1.0.0`  
**Organisasi / Pengelola:** Pemerintah Kabupaten Lombok Barat / Panitia Rekapitulasi Pilkades  
**Status Dokumen:** **RELEASED**

---

### DATA IDENTIFIKASI & DUKUNGAN TEKNIS (Clause 4.3)
* **Nama Sistem**: Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)
* **Cakupan Data Resmi**: 10 Kecamatan, 77 Desa, 706 TPS (batas konfigurasi 1–20 TPS per desa), dan 300 Calon
* **Klasifikasi Distribusi**: Publik (Dasbor Rekapitulasi) & Terbatas (Portal Operator TPS & Portal Admin)
* **Dukungan Teknis Hari Pelaksanaan**: Koordinator IT Pilkades Kabupaten / Admin Kecamatan

---

### PERSYARATAN LINGKUNGAN OPERASIONAL MINIMUM (Clause 4.3 & 5.2)

> ⚠️ **PERSYARATAN PERANGKAT MINIMUM PENGGUNA**:
> * **Perangkat Operator TPS**: Ponsel Android / iOS (layar minimal lebar 360px) dengan kamera belakang berfungsi baik dan ruang penyimpanan sementara minimal 50 MB.
> * **Perangkat Admin Verifikator**: Laptop/PC dengan resolusi minimal 1280×720 px untuk tampilan belah layar (*split-screen*) foto Form C1 dan angka suara.
> * **Peramban Web (Browser)**: Google Chrome, Safari iOS, atau Microsoft Edge versi terbaru dengan dukungan JavaScript & izin **Kamera** aktif untuk domain aplikasi (`Permissions-Policy: camera=(self)`).
> * **Koneksi Jaringan**: Koneksi seluler 3G/4G/Wi-Fi stabil (foto Form C1 otomatis dikompresi di ponsel menjadi $\le 1\text{ MB}$ agar cepat terkirim).

---

## DAFTAR ISI (TABLE OF CONTENTS)

* [1. PENDAHULUAN & KONVENSI PANDUAN](#1-pendahuluan--konvensi-panduan)
* [2. KONSEP OPERASIONAL & PERAN PENGGUNA](#2-konsep-operasional--peran-pengguna)
* [3. PANDUAN TUGAS PENGGUNA (INSTRUCTIONAL MODE)](#3-panduan-tugas-pengguna-instructional-mode)
  * [3.1 Publik: Memantau Rekapitulasi, Daftar Pemenang & Status TPS](#31-publik-memantau-rekapitulasi-daftar-pemenang--status-tps)
  * [3.2 Operator TPS: Login, Input Suara Live (Draft), Foto C1 & Submit Final](#32-operator-tps-login-input-suara-live-draft-foto-c1--submit-final)
  * [3.3 Admin: Pengaturan Jadwal WITA, Master Data & Akun Operator](#33-admin-pengaturan-jadwal-wita-master-data--akun-operator)
  * [3.4 Admin: Verifikasi Live FIFO, Filter Kecamatan & Matriks 77 Desa](#34-admin-verifikasi-live-fifo-filter-kecamatan--matriks-77-desa)
* [4. REFERENSI STATUS, IKON & KATALOG ERROR (REFERENCE MODE)](#4-referensi-status-ikon--katalog-error-reference-mode)
  * [4.1 Katalog Badge Status Data & TPS](#41-katalog-badge-status-data--tps)
  * [4.2 Katalog Pesan Error & Cara Mengatasinya](#42-katalog-pesan-error--cara-mengatasinya)
* [5. GLOSARIUM & DOKUMEN TERKAIT](#5-glosarium--dokumen-terkait)

---

## 1. PENDAHULUAN & KONVENSI PANDUAN

### 1.1 Format Informasi Kritis (Peringatan & Catatan)
Setiap peringatan penting ditempatkan **sebelum** langkah kerja dijalankan:

| Format Notasi | Makna |
| :--- | :--- |
| **Teks Tebal (Bold)** | Tombol, menu, tab, atau kolom di layar aplikasi |
| `Kode Monospace` | Kode status API, rute URL, atau nilai parameter |
| 🚫 **WARNING** | Tindakan permanen atau berdampak ke seluruh sistem (misal mengunci TPS / menutup pelaksanaan) |
| ⚠️ **CAUTION** | Peringatan kehati-hatian agar data atau kredensial tidak keliru |
| 💡 **NOTE** | Tips penggunaan praktis di lapangan |

---

## 2. KONSEP OPERASIONAL & PERAN PENGGUNA

```mermaid
flowchart LR
    OP["1. Operator TPS\n(Simpan Draft Live & Foto C1)"] -->|"Klik Submit Final & Kunci"| ANTRE["2. Antrean Verifikasi\n(Menunggu Verifikasi Admin)"]
    ANTRE -->|"Cek C1 + Setujui / Koreksi"| VALID["3. Terverifikasi (Valid)\n(Suara Valid & Foto C1 Publik)"]
```

| Peran | Halaman Akses | Tugas Utama |
|---|---|---|
| **Publik / Masyarakat** | `/` dan `/desa/[id]` | Melihat progres kabupaten, daftar pemenang desa (**Valid** vs **Sementara**), grafik, dan status pengisian per TPS tanpa informasi privat. |
| **Operator TPS** | `/operator/login` dan `/operator` | Masuk sesuai mode aktif Admin (`PIN` / `Password` / `Magic Link`), mengisi angka suara live (`DRAFT`), mengunggah foto Form C1, dan melakukan `Submit Final`. |
| **Admin Verifikator** | `/admin/login`, `/admin`, `/admin/master`, `/admin/operators`, `/admin/settings` | Mengatur jadwal WITA & mode akses, mengelola desa/calon/operator, memverifikasi & mengoreksi angka/foto C1 per kecamatan, memantau matriks 77 desa, dan menutup pelaksanaan. |

---

## 3. PANDUAN TUGAS PENGGUNA (INSTRUCTIONAL MODE)

### 3.1 Publik: Memantau Rekapitulasi, Daftar Pemenang & Status TPS

1. Buka halaman utama aplikasi (`/`).
2. Periksa **Banner Jadwal WITA** dan **5 Kartu KPI** di bagian atas:
   * **Suara Valid**: hanya menjumlahkan TPS yang sudah disetujui Admin (`TERVERIFIKASI`).
   * **Suara Sementara**: menjumlahkan suara dari TPS berstatus `DRAFT` + `MENUNGGU_VERIFIKASI` (otomatis bernilai `0` ketika seluruh TPS telah terverifikasi).
   * **Total Suara**: penjumlahan **Suara Valid + Suara Sementara**.
3. Gunakan kotak **Cari desa/kecamatan/calon**, dropdown **Filter Kecamatan**, atau tombol filter status (**Semua**, **Valid**, **Sementara**) yang bekerja langsung di browser. Untuk mengambil data perolehan suara terbaru dari server, tekan tombol **Segarkan**.
4. Ketuk tab **Grafik Kecamatan** untuk melihat grafik progres per kecamatan, atau tetap pada **Daftar Pemenang**.
5. Ketuk tombol **Lihat Grafik & Rincian TPS →** pada kartu desa untuk membuka halaman `/desa/[id]` guna melihat ringkasan KPI (**Suara Valid**, **Suara Sementara**, **Total Suara**, **TPS Terverifikasi**), **Selisih Suara** antar calon, grafik per calon, persentase suara, dan status keterisian tiap TPS. *(Foto bukti Form C1 dijaga tetap privat hanya untuk pemeriksaan Admin guna menjaga privasi dan hemat bandwidth.)*

---

### 3.2 Operator TPS: Login, Input Suara Live (Draft), Foto C1 & Submit Final

> ⚠️ **CAUTION (SYARAT WAKTU & PERANGKAT):**
> Penginputan hanya diizinkan pada **Tanggal Pelaksanaan resmi (zona waktu WITA)** saat status sistem **TERBUKA**. Pastikan jam perangkat normal dan izin kamera browser aktif.

#### Langkah A — Masuk ke Portal Operator (`/operator/login`)
1. Buka tautan yang diberikan Admin:
   * **Jika memakai Magic Link**: Cukup klik tautan khusus dari Admin (`/operator/login?token=...`). Sistem langsung memverifikasi dan membuka halaman `/operator` otomatis.
   * **Jika memakai Kode Operator & PIN**: Masukkan **Kode Operator** (misal `OP-BADRAIN-01`) dan **PIN 6 digit**, lalu tekan **Masuk ke Form Input**.
   * **Jika memakai Username & Password**: Pilih tab **Password**, masukkan username & sandi, lalu tekan **Masuk ke Form Input**.
2. Akun Operator per TPS otomatis diarahkan ke form TPS tugasnya. (Operator lintas TPS dapat memilih Desa dan mengetuk kotak nomor TPS di grid.)

#### Langkah B — Input Suara Live (`DRAFT`) & Unggah Foto Form C1
1. Ketuk kolom angka pada setiap calon dan masukkan perolehan suara sah (keyboard angka otomatis muncul di HP).
2. Tekan tombol **Simpan Draft** di bagian bawah layar. Anda dapat memperbarui angka dan menekan **Simpan Draft** berkali-kali selama penghitungan berlangsung tanpa membuat data ganda.
   * 💡 **NOTE:** Jika jaringan terputus saat menyimpan draft, angka yang sudah Anda ketik tetap aman di layar—tekan **Coba Lagi** saat sinyal kembali stabil.
3. Pada bagian **Bukti Foto Form C1**, tekan **Ambil Foto Kamera** (atau **Pilih dari Galeri**), lalu potret lembar Form C1 secara tegak dan jelas.
   * Sistem hanya menerima gambar asli **JPG, PNG, atau WebP** (maksimal 5 MB) dan mengompresi foto otomatis di HP sebelum diunggah.

#### Langkah C — Submit Final & Kunci Data TPS

> 🚫 **WARNING (DATA TERKUNCI PERMANEN BAGI OPERATOR):**
> Setelah Anda menekan **Submit Final** dan mengonfirmasi dialog, data suara dan foto Form C1 untuk TPS tersebut **langsung terkunci** dan **tidak dapat diubah lagi oleh Operator**. Jika di kemudian hari ditemukan kekeliruan pengetikan, hanya **Admin** yang dapat mengoreksinya.

1. Pastikan seluruh angka calon dan **Bukti Foto Form C1** sudah benar serta pratinjau gambar terlihat jelas.
2. Gulir ke bagian bawah kartu **Bukti Foto Form C1**, lalu tekan tombol **Submit Final & Kunci**.
3. Periksa kembali ringkasan angka setiap calon pada modal konfirmasi, lalu tekan **Ya, Submit Final & Kunci**.
4. Status TPS berubah menjadi biru **Menunggu Verifikasi**, dan seluruh kolom terkunci (*read-only*).

---

### 3.3 Admin: Pengaturan Jadwal WITA, Master Data & Akun Operator

1. **Masuk Admin:** Buka `/admin/login`, masukkan email & password Admin.
2. **Pengaturan Jadwal, Visibilitas Publik & Link Pimpinan (`/admin/settings`):**
   * Tetapkan **Tanggal Pelaksanaan (WITA)** (`YYYY-MM-DD`) dan **Jam Mulai Penghitungan Suara (WITA)** (`HH:MM`, default pukul `14:00` WITA / jam 2 siang). Penginputan Operator baru terbuka pada tanggal tersebut setelah waktu server WITA mencapai jam mulai yang ditetapkan.
   * Pilih **Mode Akses Operator** (`Kode PIN`, `Password`, `Token Magic Link`, atau `Izinkan Ketiganya`).
   * Gunakan tombol **Tutup Halaman Publik Sementara / Buka Kembali Halaman Publik** untuk menyembunyikan atau menampilkan kembali rekapitulasi masyarakat umum (`/` & `/desa/[id]`) tanpa memengaruhi akses Admin maupun Pimpinan.
   * Klik **Terbitkan / Rotasi Link Pimpinan** untuk membuat satu tautan khusus (`/pimpinan/login?token=...`) bagi pimpinan memantau **Rekap 77 Desa**, **Monitoring 77 Desa**, dan **Selisih Tipis ($\le$10)** secara hanya-baca tanpa akses foto Form C1.

   > 🚫 **WARNING (PENUTUPAN MANUAL):**
   > Menekan **Selesaikan & Kunci Seluruh Penginputan Sekarang** langsung mengunci akses input seluruh Operator di 77 desa seketika meskipun masih di tanggal pelaksanaan. Gunakan hanya jika pemungutan/rekapitulasi telah resmi selesai atau dalam keadaan darurat.

3. **Master Desa & Calon (`/admin/master`):**
   * Cari desa, atur jumlah TPS per desa (`1` s.d. `20` TPS), dan kelola nama/nomor urut calon (sistem mencegah nomor urut ganda dalam satu desa).
4. **Manajemen Operator TPS (`/admin/operators`):**
   * Buat akun operator manual, atau tekan **Generate Akun TPS per Desa** untuk membuat akun seluruh TPS di desa tersebut beserta tombol **Salin Pesan WA** / ekspor CSV.
   * Setiap akun dibatasi **1 sesi aktif pada satu waktu**. Apabila ada percobaan login ganda dari perangkat lain, akses kedua ditolak (`SESSION_ALREADY_ACTIVE`) dan muncul badge **Peringatan Login Ganda** di `/admin/operators`.
   * Gunakan tombol **Cabut Sesi** bila HP operator rusak/ganti perangkat tanpa perlu mengganti Magic Link, gunakan **Rotasi / Link Baru** bila Magic Link diduga bocor (tautan lama langsung hangus dan sesi lama gugur), atau **Buka Kunci** jika akun terkena kunci 5x salah input.

---

### 3.4 Admin: Verifikasi Live FIFO, Filter Kecamatan & Matriks 77 Desa

1. Buka halaman utama Admin (`/admin`).
2. Periksa badge indikator **`Live (Realtime + 15d)`** dan aktifkan/matikan tombol **Suara** sesuai kebutuhan.
3. **Jika Verifikasi Dibagi antar Beberapa Admin:** Pilih kecamatan tugas Anda pada dropdown **Filter Wilayah Kecamatan** di panel kiri. Pilihan ini tersimpan di browser Anda, memfokuskan antrean FIFO, *Auto-Next*, dan notifikasi suara hanya untuk kecamatan tersebut.
4. Pada panel kanan, periksa foto Form C1 menggunakan toolbar **`Zoom +`**, **`Zoom -`**, dan **`Putar 90°`**, lalu bandingkan dengan angka input Operator.
   * **Jika angka & foto sudah cocok:** Isi Catatan Admin (opsional) dan tekan **Setujui & Lanjut TPS Berikutnya** (*Auto-Next* ke antrean FIFO berikutnya).
   * **Jika ada salah ketik atau foto buram/keliru:** Ubah angka pada kolom calon atau klik **Ganti Foto C1**, lalu tekan **Simpan Koreksi, Verifikasi & Lanjut**; atau tekan **Kembalikan ke Draft (Minta Operator Perbaiki)** sambil mengisi alasan perbaikan agar Operator wajib membetulkan dan *Submit Final* ulang dari perangkatnya.
5. Buka tab **Monitoring 77 Desa** untuk memantau progres seluruh kabupaten menggunakan 5 tombol filter cepat (**Semua Desa**, **Perlu Verifikasi**, **Masih Draft**, **Belum Masuk**, **100% Valid**), dan klik kotak nomor TPS berwarna biru/kuning/hijau untuk memeriksa berkasnya langsung.
6. Buka tab **Selisih Tipis ($\le$10)** untuk memantau desa-desa dengan selisih suara #1 dan #2 bernilai $0$ s.d. $10$ suara (rawan potensi gugatan), membedakan yang sudah `VALID 100%` vs `SEMENTARA`, dan langsung membuka tombol **Cek TPS & C1** untuk audit ulang foto Form C1 di desa terkait.

---

## 4. REFERENSI STATUS, IKON & KATALOG ERROR (REFERENCE MODE)

### 4.1 Katalog Badge Status Data & TPS

| Label Status | Warna | Makna Operasional |
|---|---|---|
| **Belum Diisi / Kosong** | Abu-abu (`neutral`) | Operator belum menyimpan data maupun foto untuk TPS tersebut |
| **Draft (Bisa Diubah)** | Kuning/Amber (`draft`) | Operator sudah menyimpan angka sementara (`provisional`); masih bebas diedit |
| **Menunggu Verifikasi** | Biru (`pending`) | Operator sudah *Submit Final*; TPS terkunci bagi Operator, menunggu cek Admin |
| **Terverifikasi (Valid)** | Hijau (`valid`) | Disetujui/dikoreksi Admin berdasarkan Form C1; resmi masuk **Suara Valid** |
| **VALID (100%)** *(Desa)* | Hijau (`valid`) | Seluruh TPS (`1..tps_count`) di desa tersebut sudah `TERVERIFIKASI` |
| **SEMENTARA** *(Desa)* | Kuning (`draft`) | Sudah ada data masuk, namun masih ada TPS belum `TERVERIFIKASI` |

### 4.2 Katalog Pesan Error & Cara Mengatasinya

| Kode Error / Gejala | HTTP | Penyebab | Solusi Pemulihan |
|---|:---:|---|---|
| `SCHEDULE_LOCKED` | `403` | Tanggal hari ini (WITA) $\neq$ `election_date` atau Admin mengaktifkan *Tutup Pelaksanaan* | Admin memeriksa `/admin/settings` untuk mencocokkan tanggal pelaksanaan & status kunci |
| `TPS_ALREADY_SUBMITTED` | `409` | Operator mencoba mengubah draft TPS yang sudah *Submit Final* | Hubungi Admin kecamatan/kabupaten untuk koreksi via `/admin` |
| `C1_PHOTO_REQUIRED` | `400` | Operator menekan *Submit Final* sebelum mengunggah foto Form C1 | Unggah foto Form C1 (JPG/PNG/WebP) terlebih dahulu |
| `RATE_LIMITED` | `429` | Operator menyimpan draft $> 15$ kali/menit atau mengunggah foto Form C1 $> 5$ kali dalam 10 menit *(pada spam ekstrem $>30$/menit atau $>12$/10 menit akun otomatis dibekukan)* | Tunggu sebentar sebelum mencoba lagi (atau hubungi Admin untuk mengaktifkan ulang bila terkena *Auto-Lock Spam*) |
| `ACCOUNT_LOCKED` | `429` | Terjadi 5x percobaan login Operator gagal berturut-turut | Tunggu 15 menit atau minta Admin klik **Buka Kunci** di `/admin/operators` |
| `INVALID_AUTH_MODE` | `403` | Metode login (PIN/Password/Link) tidak sesuai mode aktif di `/admin/settings` | Gunakan metode yang aktif atau minta Admin mengaktifkan mode `ALL` |
| `VALIDATION_ERROR` | `400` | Format file foto palsu/rusak (non-JPG/PNG/WebP), ukuran $> 5\text{ MB}$, resolusi $> 6000\text{ px}$, atau angka negatif | Ambil ulang foto langsung via tombol **Ambil Foto Kamera** & periksa angka |
| *Signed URL Foto C1 gagal dimuat* | - | Tautan foto privat berdurasi 300 detik sudah kedaluwarsa karena halaman terbuka $> 5$ menit | Tekan tombol **Muat Ulang Signed URL** atau tombol **Segarkan** |
| *Izin Kamera Ditolak* | - | Browser memblokir akses kamera | Buka setelan izin situs di Chrome/Safari dan pilih *Izinkan Kamera*, atau pakai **Pilih dari Galeri** |

---

## 5. GLOSARIUM & DOKUMEN TERKAIT

- **Form C1:** Dokumen berita acara penghitungan perolehan suara di tingkat TPS sebagai bukti sah verifikasi Admin.
- **WITA (`Asia/Makassar`):** Zona waktu UTC+8 yang menjadi acuan baku penguncian jadwal pelaksanaan di server.
- **Auto-Next FIFO:** Mekanisme halaman Admin yang otomatis membuka berkas TPS berikutnya (*First-In, First-Out*) setelah Admin menyetujui satu TPS.
- **Magic Link:** Tautan masuk unik ber-token untuk Operator TPS yang diautentikasi otomatis tanpa mengetik password/PIN.

**Dokumen Terkait:**
- [README Proyek](../../README.md)
- [Rencana Deployment (`DEPLOYMENT_PLAN.md`)](./DEPLOYMENT_PLAN.md)
- [SOP Operasional & Pemeliharaan (`OPERATIONS.md`)](./OPERATIONS.md)
- [Laporan Hasil QA (`QA_REPORT.md`)](../04-quality/QA_REPORT.md)
