# TEMPLAT PRAKTIS DOKUMENTASI PENGGUNA PERANGKAT LUNAK (USER MANUAL & ONLINE HELP STRUCTURE)
**Berdasarkan Standar IEEE Std 1063-2001 & Diselaraskan dengan IEEE/EIA 12207.1-1997**

---

## PETUNJUK PENGGUNAAN TEMPLAT

> **Catatan Penggunaan**:
> Templat ini dirancang untuk menyusun **Dokumen Pengguna Perangkat Lunak (*Software User Documentation*)** baik dalam format **Cetak (*Printed Manual*)** maupun **Elektronik (*Online Help System*)** sesuai standar **IEEE Std 1063-2001**.
> 
> **Aturan Penulisan IEEE Std 1063-2001**:
> 1. **Pemisahan Mode Penggunaan (*Usage Modes*)**:
>    - **Instructional Mode (Mode Instruksional/Tugas)**: Berfokus pada langkah kerja (*task-oriented*) dan tutorial untuk memandu pengguna menyelesaikan tugas.
>    - **Reference Mode (Mode Referensi)**: Berfokus pada pencarian cepat (*random access*) seperti daftar perintah, elemen UI, atau pesan kesalahan (disusun alfabetis).
> 2. **Struktur Kedalaman (*Subdivision Limits*)**:
>    - Dokumen Cetak: Maksimal 3 tingkat sub-bab (contoh: `1.2.3.4` adalah level terendah).
>    - Dokumen Elektronik/Online: Akses informasi maksimal **3 lompatan (*jumps/links*)** dari halaman utama topik.
> 3. **Format Peringatan Bahaya (*Warning, Caution, Note*)**:
>    - Wajib ditempatkan **sebelum** langkah kerja yang bersangkutan.
>    - Harus memuat: *Flag word*, *Graphic symbol*, *Hazard description*, *Prevention text*, *Consequences*, dan *Remedies*.
> 4. **Gaya Penulisan Langkah Kerja**:
>    - Gunakan kalimat perintah (*imperative mood*, contoh: "Klik tombol **Simpan**", bukan "Pengguna menekan tombol simpan").
>    - Setiap langkah wajib mencantumkan hasil yang diharapkan (*expected result/system response*).
> 
> *Teks di dalam tanda kurung siku `[ ... ]` atau cetak miring merupakan petunjuk pengisian yang dapat dihapus/diganti saat dokumen akhir disusun.*

---

# [NAMA PRODUK PERANGKAT LUNAK]
## DOKUMEN PENGGUNA PERANGKAT LUNAK / USER MANUAL

**Versi Dokumen:** [X.Y.Z]  
**Tanggal Penerbitan:** [Tanggal / Bulan / Tahun]  
**Versi Perangkat Lunak:** [vX.Y.Z]  
**Organisasi Penerbit:** [Nama Perusahaan / Organisasi]  
**Status Dokumen:** [Draft / Approved / Released]  

---

### DATA IDENTIFIKASI & HAK CIPTA (Clause 4.3)

* **Hak Cipta**: Copyright © [Tahun] oleh [Nama Organisasi]. All rights reserved.
* **Merek Dagang**: [Daftar merek dagang yang relevan].
* **Pembatasan Distribusi**: [Tentukan klasifikasi dokumen: Rahasia / Internal / Publik].
* **Kontak Dukungan Teknis & Layanan Pelanggan**:
  * **Email Dukungan**: [Email Helpdesk Organisasi]
  * **Telepon / Helpdesk**: [Nomor Kontak Layanan]
  * **Portal Bantuan Online**: [URL Portal Bantuan]
  * **Alamat Fisik**: [Alamat Lengkap Perusahaan]

---

### PERINGATAN KELAYAKAN LINGKUNGAN & SISTEM (Clause 4.3 & 5.2)

> ⚠️ **PERSYARATAN LINGKUNGAN OPERASIONAL MINIMUM**:
> Sebelum menginstal dan menjalankan **[Nama Perangkat Lunak]**, pastikan lingkungan sistem Anda memenuhi spesifikasi minimum berikut:
> * **Perangkat Keras (Hardware)**: CPU [Spesifikasi], RAM [Kapasitas], Ruang Disk [Kapasitas].
> * **Sistem Operasi (OS)**: [Windows / Linux / macOS].
> * **Browser (untuk Online Help / Web App)**: [Browser Terdukung & Versi Minimum].
> * **Prasyarat Akses Elektronik**: Informasi instalasi awal, instruksi memulai aplikasi, serta kontak dukungan teknis wajib tersedia dalam format **cetak/file mandiri** sebelum akses Help Elektronik dapat dibuka.

---

## DAFTAR ISI (TABLE OF CONTENTS) (Clause 5.7.1)

* [DAFTAR ISI](#daftar-isi-table-of-contents-clause-571)
* [DAFTAR ILUSTRASI & TABEL](#daftar-ilustrasi--tabel-clause-572)
* [1. PENDAHULUAN & PANDUAN PENGGUNAAN DOKUMEN](#1-pendahuluan--panduan-penggunaan-dokumen-clause-32--44)
  * [1.1 Tujuan dan Ruang Lingkup Dokumen](#11-tujuan-dan-ruang-lingkup-dokumen)
  * [1.2 Audiens Sasaran](#12-audiens-sasaran)
  * [1.3 Peta Dokumen & Panduan Navigasi](#13-peta-dokumen--panduan-navigasi)
  * [1.4 Konvensi Penulisan & Notasi GUI](#14-konvensi-penulisan--notasi-gui)
  * [1.5 Format Informasi Kritis (Peringatan & Catatan)](#15-format-informasi-kritis-peringatan--catatan)
* [2. KONSEP OPERASIONAL (CONCEPT OF OPERATIONS)](#2-konsep-operasional-concept-of-operations-clause-45)
  * [2.1 Gambaran Umum Sistem & Alur Kerja](#21-gambaran-umum-sistem--alur-kerja)
  * [2.2 Peran Pengguna (User Roles) & Hak Akses](#22-peran-pengguna-user-roles--hak-akses)
* [3. PROSEDUR UMUM & OPERASI DASAR SISTEM](#3-prosedur-umum--operasi-dasar-sistem-clause-46)
  * [3.1 Instalasi dan De-instalasi Aplikasi](#31-instalasi-dan-de-instalasi-aplikasi)
  * [3.2 Orientasi Antarmuka Pengguna (GUI)](#32-orientasi-antarmuka-pengguna-gui)
  * [3.3 Prosedur Log-in dan Log-off](#33-prosedur-log-in-dan-log-off)
  * [3.4 Operasi Data Dasar (CRUD - Create, Read, Update, Delete)](#34-operasi-data-dasar-crud---create-read-update-delete)
  * [3.5 Pembatalan, Penghentian, dan Pengulangan Operasi](#35-pembatalan-penghentian-dan-pengulangan-operasi)
* [4. MODUL INSTRUKSIONAL & PROSEDUR TUGAS (INSTRUCTIONAL MODE)](#4-modul-instruksional--prosedur-tugas-instructional-mode-clause-47--55)
  * [4.1 Prosedur Tugas 1: [Nama Tugas Utama A]](#41-prosedur-tugas-1-nama-tugas-utama-a)
  * [4.2 Prosedur Tugas 2: [Nama Tugas Utama B]](#42-prosedur-tugas-2-nama-tugas-utama-b)
  * [4.3 Tutorial Terpandu (Guided Tutorial with Sample Data)](#43-tutorial-terpandu-guided-tutorial-with-sample-data)
* [5. REFERENSI PERINTAH & ELEMEN ANTARMUKA (REFERENCE MODE)](#5-referensi-perintah--elemen-antarmuka-reference-mode-clause-48--56)
  * [5.1 Kamus Perintah & Sintaks Perangkat Lunak](#51-kamus-perintah--sintaks-perangkat-lunak)
  * [5.2 Katalog Elemen Antarmuka (GUI Components & Icons)](#52-katalog-elemen-antarmuka-gui-components--icons)
  * [5.3 Pintasan Papan Ketik (Keyboard Shortcuts)](#53-pintasan-papan-ketik-keyboard-shortcuts)
* [6. PESAN KESALAHAN & PENANGANAN MASALAH (ERROR RESOLUTION)](#6-pesan-kesalahan--penanganan-masalah-error-resolution-clause-49)
  * [6.1 Daftar Pesan Kesalahan & Tindakan Perbaikan](#61-daftar-pesan-kesalahan--tindakan-perbaikan)
  * [6.2 Panduan Troubleshooting Masalah Umum](#62-panduan-troubleshooting-masalah-umum)
  * [6.3 Prosedur Pelaporan Masalah ke Helpdesk](#63-prosedur-pelaporan-masalah-ke-helpdesk)
* [7. ARSITEKTUR & STRUKTUR ONLINE HELP (ELECTRONIC FORMAT)](#7-arsitektur--struktur-online-help-electronic-format-clause-52-574-58)
  * [7.1 Peta Topik & Hirarki Navigasi Online Help](#71-peta-topik--hirarki-navigasi-online-help)
  * [7.2 Integrasi Context-Sensitive Help & Tooltips](#72-integrasi-context-sensitive-help--tooltips)
  * [7.3 Fitur Pencarian (Search Capability & Keywords)](#73-fitur-pencarian-search-capability--keywords)
* [8. GLOSARIUM & REFERENSI TERKAIT](#8-glosarium--referensi-terkait-clause-410-411)
  * [8.1 Glosarium Istilah, Singkatan, dan Akronim](#81-glosarium-istilah-singkatan-dan-akronim)
  * [8.2 Sumber Informasi Terkait & Referensi](#82-sumber-informasi-terkait--referensi)
* [9. INDEKS (INDEX)](#9-indeks-index-clause-573--annex-b)

---

## DAFTAR ILUSTRASI & TABEL (Clause 5.7.2)

### Daftar Gambar
* Gambar 1: Alur Kerja Utama Perangkat Lunak ............................................ Halaman [X]
* Gambar 2: Tata Letak Antarmuka Utama (Dashboard GUI) .................... Halaman [X]
* Gambar 3: Dialog Konfirmasi Penghapusan Data ..................................... Halaman [X]

### Daftar Tabel
* Tabel 1: Matriks Hak Akses Peran Pengguna ........................................... Halaman [X]
* Tabel 2: Konvensi Tipografi dan Notasi GUI ........................................... Halaman [X]
* Tabel 3: Referensi Pintasan Papan Ketik (Shortcuts) ............................... Halaman [X]
* Tabel 4: Matriks Penanganan Pesan Kesalahan ........................................ Halaman [X]

---

## 1. PENDAHULUAN & PANDUAN PENGGUNAAN DOKUMEN (Clause 3.2 & 4.4)

### 1.1 Tujuan dan Ruang Lingkup Dokumen
Dokumen ini disusun untuk memberikan panduan komprehensif bagi pengguna dalam mengoperasikan **[Nama Perangkat Lunak]** Versi **[vX.Y.Z]**. Dokumen ini mencakup instruksi tugas harian (*instructional mode*) serta referensi cepat elemen antarmuka dan pesan kesalahan (*reference mode*).

### 1.2 Audiens Sasaran
Dokumen ini dirancang untuk beberapa kelompok pengguna berikut:
* **Pengguna Akhir (*End User*)**: Menggunakan aplikasi untuk tugas operasional harian. (Disarankan membaca Bab 1, 2, 3, dan 4).
* **Administrator Sistem**: Mengelola akun, konfigurasi, dan akses data. (Disarankan membaca seluruh bab termasuk Bab 5 & 6).
* **Operator Teknis / Helpdesk**: Membantu pemecahan masalah pengguna. (Disarankan merujuk pada Bab 5, 6, dan 8).

### 1.3 Peta Dokumen & Panduan Navigasi
Dokumen ini dapat diakses dalam dua format:
1. **Dokumen Cetak / PDF**: Menggunakan nomor halaman, daftar isi, dan indeks alfabetis di bagian akhir.
2. **Online Help (Elektronik)**: Menggunakan navigasi *tree-view*, link dua arah (*bi-directional links*), tombol *Back/Next*, serta kotak pencarian teks.

### 1.4 Konvensi Penulisan & Notasi GUI (Clause 5.6)
Untuk mempermudah pemahaman, dokumen ini menerapkan konvensi format visual berikut:

| Elemen / Notasi | Gaya Format Tipografi | Contoh Penggunaan | Meaning / Meaningful Action |
| :--- | :--- | :--- | :--- |
| **Teks Literal (Input)** | `Font Courier / Code` | Ketik `user_operasional` pada kolom ID. | Teks yang harus diketik persis oleh pengguna. |
| **Variabel (Input)** | `<Teks Miring dalam Sudut>` | Ketik `<kredensial_pengguna>`. | Teks yang diganti dengan nilai spesifik pengguna. |
| **Elemen GUI (Tombol/Menu)** | **Teks Tebal (Bold)** | Klik tombol **Simpan**, pilih menu **File > Cetak**. | Nama tombol, menu, atau label yang terlihat pada layar. |
| **Pintasan Keyboard** | `[Kombinasi Tombol]` | Tekan `[Ctrl] + [S]` untuk menyimpan. | Tombol fisik pada keyboard yang ditekan bersamaan. |
| **Pesan Sistem / Output** | *Teks Miring (Italic)* | Sistem menampilkan *Data Berhasil Disimpan*. | Respons atau pesan yang muncul di layar. |

### 1.5 Format Informasi Kritis (Peringatan & Catatan) (Clause 5.4)
Informasi penting dan berbahaya selalu ditempatkan **sebelum** langkah atau prosedur terkait dilaksanakan.

> 🚫 **WARNING (PERINGATAN BAHAYA TEKNIS/KESELAMATAN)**
> * **Simbol**: ⚡ / 🚫
> * **Deskripsi Bahaya**: Mematikan daya server secara paksa saat pengubahan database berlangsung.
> * **Tindakan Pencegahan**: Selalu jalankan perintah `shutdown` secara aman atau gunakan tombol **Log-off**.
> * **Konsekuensi**: Kerusakan permanen pada database sistem dan kehilangan seluruh transaksi harian.
> * **Tindakan Pemulihan**: Melakukan *restore database* dari cadangan fisik terakhir (*backup image*).

> ⚠️ **CAUTION (PERHATIAN KERUSAKAN DATA)**
> * **Simbol**: ⚠️
> * **Deskripsi Bahaya**: Menghapus direktori induk modul tanpa mengunduh arsip.
> * **Tindakan Pencegahan**: Pastikan arsip telah diunduh sebelum menekan tombol **Hapus Permanen**.
> * **Konsekuensi**: Data transaksi historis tidak dapat dipulihkan kembali dari antarmuka pengguna.
> * **Tindakan Pemulihan**: Menghubungi Administrator Sistem untuk pemulihan data tingkat lanjut.

> 💡 **NOTE (CATATAN KHUSUS)**
> * **Simbol**: 💡
> * **Penjelasan**: Pembayaran menggunakan kartu kredit memerlukan waktu konfirmasi 1-3 menit dari penyedia jasa pembayaran.

---

## 2. KONSEP OPERASIONAL (CONCEPT OF OPERATIONS) (Clause 4.5)

### 2.1 Gambaran Umum Sistem & Alur Kerja
**[Nama Perangkat Lunak]** dirancang untuk mengotomatiskan proses [Jelaskan fungsi utama sistem, misalnya: *pengelolaan persediaan barang dan pemrosesan pesanan*]. 

```
+------------------+      +-----------------------+      +----------------------+
|  Input Data oleh | ---> | Pemrosesan & Valida-  | ---> | Generasi Laporan &   |
|  Pengguna (GUI)  |      | si Sistem (Backend)   |      | Output Transaksi     |
+------------------+      +-----------------------+      +----------------------+
```
*Gambar 1: Alur Kerja Utama Perangkat Lunak*

### 2.2 Peran Pengguna (User Roles) & Hak Akses
Tabel berikut menjelaskan pembagian hak akses dalam aplikasi:

| Peran Pengguna (*Role*) | Deskripsi Peran | Hak Akses Fitur Utama |
| :--- | :--- | :--- |
| **Operator / Staff** | Menginput dan mengedit data operasional harian. | Input transaksi, lihat laporan pribadi, cetak resi. |
| **Manager / Supervisor** | Menyetujui transaksi dan melihat analitik harian. | Otorisasi pembatalan, cetak laporan konsolidasi. |
| **System Admin** | Mengelola konfigurasi aplikasi dan pengguna. | Manajemen user, backup data, audit log sistem. |

---

## 3. PROSEDUR UMUM & OPERASI DASAR SISTEM (Clause 4.6)

### 3.1 Instalasi dan De-instalasi Aplikasi
#### 3.1.1 Prosedur Instalasi Aplikasi
1. Buka file installer `[NamaInstaller].exe` atau `[NamaInstaller].pkg`.
2. Ikuti instruksi pada layar *Wizard Instalasi*.
3. Klik **Finish** saat instalasi selesai.

#### 3.1.2 Prosedur De-instalasi
1. Buka **Control Panel > Programs and Features** (pada Windows) atau hapus dari folder **Applications** (pada macOS).
2. Pilih **[Nama Perangkat Lunak]** lalu klik **Uninstall**.

### 3.2 Orientasi Antarmuka Pengguna (GUI)
Antarmuka aplikasi terdiri dari 4 area utama:
1. **Header Bar**: Berisi informasi akun pengguna aktif dan tombol Log-out.
2. **Navigation Sidebar**: Menu navigasi untuk berpindah antar modul aplikasi.
3. **Main Work Area**: Area kerja utama untuk penginputan dan menampilkan data.
4. **Status Bar**: Menampilkan status koneksi jaringan dan pesan indikator proses.

### 3.3 Prosedur Log-in dan Log-off
#### Prosedur 3.3.1: Melakukan Log-in ke Aplikasi
* **Prasyarat**: Pengguna telah memiliki Nama Pengguna (*Username*) dan Kredensial Akses yang aktif.

**Langkah-langkah**:
1. Jalankan aplikasi **[Nama Perangkat Lunak]**.
   * *Hasil yang diharapkan*: Layar Log-in muncul menampilkan kolom *Username* dan *Kredensial*.
2. Ketik nama pengguna Anda pada kolom **Username**.
3. Ketik kata sandi Anda pada kolom **Password**.
4. Klik tombol **Log In**.
   * *Hasil yang diharapkan*: Sistem memverifikasi kredensial dan menampilkan halaman **Dashboard Utama**.

### 3.4 Operasi Data Dasar (CRUD - Create, Read, Update, Delete)
* **Membuat Data Baru (Create)**: Klik tombol **+ Tambah Baru**, isi formulir, lalu klik **Simpan**.
* **Melihat Data (Read)**: Pilih data pada tabel untuk menampilkan detail informasi di panel kanan.
* **Mengubah Data (Update)**: Klik icon **Edit (Pensil)**, perbarui kolom yang diinginkan, lalu klik **Perbarui**.
* **Menghapus Data (Delete)**: Klik icon **Hapus (Tong Sampah)**, konfirmasi dialog dengan klik **Ya, Hapus**.

### 3.5 Pembatalan, Penghentian, dan Pengulangan Operasi
* **Membatalkan Proses**: Tekan tombol `[Esc]` pada keyboard atau klik tombol **Batal** pada formulir untuk membatalkan perubahan yang belum disimpan.
* **Penghentian Darurat**: Klik tombol **Stop/Abort** pada status bar jika proses ekspor data berjalan terlalu lama.

---

## 4. MODUL INSTRUKSIONAL & PROSEDUR TUGAS (INSTRUCTIONAL MODE) (Clause 4.7 & 5.5)

### 4.1 Prosedur Tugas 1: [Nama Prosedur Utama, e.g., Pembuatan Pesanan Penjualan Baru]

#### A. Informasi Awal (Preliminary Information)
* **Tujuan Prosedur**: Memandu pengguna membuat dokumen pesanan penjualan baru untuk pelanggan.
* **Prasyarat Teknis/Administratif**: 
  1. Data Pelanggan telah terdaftar di dalam sistem.
  2. Stok barang tersedia di gudang utama.
* **Material/Data yang Dibutuhkan**: Nomor ID Pelanggan, Kode Barang, dan Jumlah Pesanan.

#### B. Peringatan Khusus Prosedur
> ⚠️ **CAUTION**: Memilih kode mata uang yang salah akan mengubah seluruh kalkulasi pajak secara otomatis dan tidak dapat diubah setelah pesanan diterbitkan.

#### C. Langkah-Langkah Instruksional (Instructional Steps)

1. Pada navigasi sebelah kiri, pilih menu **Penjualan > Buat Pesanan Baru**.
   * *Hasil yang diharapkan*: Formulir *Pembuatan Pesanan Penjualan* ditampilkan di layar.

2. Pada kolom **ID Pelanggan**, ketik nomor ID pelanggan atau klik icon **Cari (Kaca Pembesar)** untuk memilih dari daftar.
   * *Format Data*: Alfanumerik 8 karakter (Contoh: `CUST-1029`).
   * *Hasil yang diharapkan*: Nama dan alamat pelanggan terisi secara otomatis pada kolom detail.

3. Pada area rincian barang, klik tombol **+ Tambah Baris Barang**.
   * *Hasil yang diharapkan*: Baris input barang baru muncul pada tabel transaksi.

4. Pilih **Kode Barang** dari menu drop-down dan masukkan jumlah kuantitas pada kolom **Jumlah**.
   * *Batasan Data*: Angka bulat positif (Range: `1` hingga `9999`).

5. Verifikasi total harga dan nilai pajak yang dihitung otomatis oleh sistem pada bagian bawah formulir.

6. Klik tombol **Simpan dan Terbitkan**.
   * *Hasil yang diharapkan*: Dialog konfirmasi penerbitan pesanan akan muncul.

7. Klik **Ya, Terbitkan**.
   * *Hasil yang diharapkan*: Pesanan disimpan dengan status *Published* dan sistem menghasilkan Nomor Pesanan resmi (Contoh: `SO-2026-00891`).

#### D. Informasi Penyelesaian (Completion Information)
* **Indikator Keberhasilan**: Muncul notifikasi hijau *Pesanan Penjualan Berhasil Diterbitkan* dan dokumen siap dicetak atau diunduh sebagai file PDF.
* **Prosedur Keluar**: Klik tombol **Keluarkah dari Modul** atau buka menu transaksi lain.

---

### 4.2 Tutorial Terpandu (Guided Tutorial with Sample Data) (Clause 2.14 & 4.7)

#### Skenario Tutorial: Latihan Penginputan Data Master Barang
* **Tujuan**: Memahami cara menginput barang baru menggunakan data contoh latihan.
* **Data Latihan yang Disediakan**:
  * *Kode Barang*: `SAMPLE-ITEM-01`
  * *Nama Barang*: `Kertas HVS A4 80gr`
  * *Kategori*: `ATK / Alat Tulis Kantor`
  * *Harga Satuan*: `55000`

**Langkah-langkah Latihan**:
1. Buka modul **Master Data > Barang**.
2. Klik tombol **Tambah Barang Contoh**.
3. Masukkan data latihan sesuai tabel di atas pada kolom yang tersedia.
4. Klik tombol **Uji Validasi Data**.
5. Amati perubahan status data dari *Draft* menjadi *Validated*.

---

## 5. REFERENSI PERINTAH & ELEMEN ANTARMUKA (REFERENCE MODE) (Clause 4.8 & 5.6)

### 5.1 Kamus Perintah & Sintaks Perangkat Lunak (jika berlaku CLI/Macro)

#### Perintah 1: `EXPORT_DATA`
* **Fungsi**: Memproses ekspor data transaksi ke file format CSV atau Excel.
* **Sintaks Perintah**:
  ```text
  EXPORT_DATA --modul=<NAMA_MODUL> --format=[csv|xlsx] [--tgl_mulai=<YYYY-MM-DD>]
  ```
* **Parameter**:
  * `--modul` *(Wajib)*: Nama modul yang diekspor (`penjualan`, `pembelian`, `stok`).
  * `--format` *(Wajib)*: Format file luaran. Pilihan: `csv` atau `xlsx`. Default: `xlsx`.
  * `--tgl_mulai` *(Opsional)*: Tanggal awal filter data (Format: `YYYY-MM-DD`).
* **Contoh Penggunaan**:
  ```text
  EXPORT_DATA --modul=penjualan --format=csv --tgl_mulai=2026-01-01
  ```
* **Hasil Eksekusi**: File hasil ekspor diunduh otomatis ke folder `Downloads/`.
* **Penghentian/Pembatalan**: Tekan `[Ctrl] + [C]` pada jendela konsol.

---

### 5.2 Katalog Elemen Antarmuka (GUI Components & Icons)

| Icon / Elemen GUI | Nama Elemen | Lokasi Tampilan | Fungsi dan Tindakan Eksekusi |
| :---: | :--- | :--- | :--- |
| 🔍 | **Icon Cari** | Header Tabel Data | Membuka kotak pencarian cepat untuk memfilter data baris. |
| 💾 | **Tombol Simpan** | Sudut Kanan Bawah Formulir | Menyimpan seluruh perubahan data ke database server. |
| 🔄 | **Icon Refresh** | Baris Status Tabel | Memperbarui data layar dengan kondisi data server terbaru. |
| ⚙️ | **Icon Pengaturan** | Sidebar Navigasi | Membuka halaman konfigurasi parameter dan preferensi aplikasi. |

---

### 5.3 Pintasan Papan Ketik (Keyboard Shortcuts)

| Kombinasi Tombol | Modul / Layar Aplikasi | Fungsi Pintasan |
| :--- | :--- | :--- |
| `[Ctrl]` + `[N]` | Semua Modul | Membuka formulir pembuatan dokumen baru. |
| `[Ctrl]` + `[S]` | Formulir Input Data | Menyimpan draft formulir aktif. |
| `[Ctrl]` + `[P]` | Layar Detail / Laporan | Membuka dialog cetak printer. |
| `[F1]` | Seluruh Layar Application | Membuka Online Help terintegrasi (*Context-Sensitive Help*). |

---

## 6. PESAN KESALAHAN & PENANGANAN MASALAH (ERROR RESOLUTION) (Clause 4.9)

### 6.1 Daftar Pesan Kesalahan & Tindakan Perbaikan

| Kode Kesalahan (*Error Code*) | Pesan yang Muncul di Layar | Kemungkinan Penyebab | Tindakan Perbaikan oleh Pengguna |
| :--- | :--- | :--- | :--- |
| `ERR-1001` | *Database connection failed.* | Koneksi jaringan terputus atau server dalam perbaikan. | Periksa kabel LAN/WiFi Anda. Klik tombol **Coba Lagi**. Jika berlanjut, hubungi IT Helpdesk. |
| `ERR-2004` | *Invalid User Credentials.* | Username atau Password yang dimasukkan salah. | Pastikan tombol Caps Lock mati dan ketik ulang kredensial Anda dengan benar. |
| `ERR-3015` | *Duplicate Entry Code detected.* | Kode barang/ID yang diketik sudah terdaftar di sistem. | Gunakan kode unik yang belum pernah digunakan sebelumnya pada database. |
| `ERR-4099` | *File size exceeds limit (Max 10MB).* | Ukuran file lampiran yang diunggah terlalu besar. | Kompres file dokumen/gambar Anda hingga di bawah 10 MB sebelum diunggah. |

---

### 6.2 Panduan Troubleshooting Masalah Umum
* **Masalah**: Aplikasi terasa lambat saat membuka laporan bulanan.
  * *Solusi*: Batasi rentang tanggal laporan maksimal 3 bulan atau gunakan fitur ekspor latar belakang (*background export*).
* **Masalah**: Printer tidak merespons saat tombol cetak ditekan.
  * *Solusi*: Pastikan printer terhubung dan diatur sebagai *Default Printer* pada sistem operasi Anda.

---

### 6.3 Prosedur Pelaporan Masalah ke Helpdesk
Jika Anda menemukan kesalahan yang tidak tercantum dalam daftar di atas:
1. Ambil tangkapan layar (*screenshot*) yang menampilkan pesan kesalahan dan seluruh area aplikasi.
2. Catat langkah-langkah sebelum kesalahan terjadi.
3. Kirim email ke unit dukungan teknis terdaftar dengan melampirkan file log aplikasi (`app.log`).

---

## 7. ARSITEKTUR & STRUKTUR ONLINE HELP (ELECTRONIC FORMAT) (Clause 5.2, 5.7.4, 5.8)

### 7.1 Peta Topik & Hirarki Navigasi Online Help
> **Aturan Struktur Online**: Navigasi dibuat maksimal **3 lompatan (*jumps*)** dari halaman utama help.

```text
[Halaman Utama Help (Home)]
  ├── 1. Panduan Awal (Jump 1)
  │     ├── Quick Start Guide (Jump 2)
  │     └── FAQ Pengguna Baru (Jump 2)
  ├── 2. Modul Penjualan (Jump 1)
  │     ├── Membuat Pesanan (Jump 2)
  │     │     └── Opsi Pajak & Diskon (Jump 3 - Level Maksimal)
  │     └── Laporan Penjualan (Jump 2)
  └── 3. Pemecahan Masalah (Jump 1)
        └── Kode Kesalahan ERR-1000 s/d ERR-5000 (Jump 2)
```

### 7.2 Integrasi Context-Sensitive Help & Tooltips
Online help terhubung secara dinamis dengan antarmuka aplikasi melalui 3 mekanisme:
1. **F1 Key Shortcut**: Menekan `[F1]` saat membuka layar transaksi akan langsung membuka topik Online Help yang sesuai dengan modul tersebut.
2. **Help Button (?)**: Tombol tanda tanya pada dialog box membuka jendela pop-up bantuan penjelas parameter.
3. **Tooltips (Hover Text)**: Mengarahkan kursor di atas icon atau label akan menampilkan deskripsi singkat fungsi dalam waktu 1 detik.

### 7.3 Fitur Pencarian (Search Capability & Keywords)
Sistem Online Help menyediakan fasilitas pencarian teks lengkap (*full-text search*) yang mendukung:
* **Pencarian Kata Kunci**: Memasukkan frasa spesifik (Contoh: "Pajak Penjualan").
* **Operator Boolean**: Menggunakan kata kunci seperti `AND`, `OR`, `NOT` (Contoh: `Pesanan AND Batal`).
* **Pencarian Kode Error**: Mencari langsung nomor kode kesalahan (Contoh: `ERR-1001`).

---

## 8. GLOSARIUM & REFERENSI TERKAIT (Clause 4.10 & 4.11)

### 8.1 Glosarium Istilah, Singkatan, dan Akronim

| Istilah / Akronim | Definisi Lengkap |
| :--- | :--- |
| **CRUD** | *Create, Read, Update, Delete* — Empat fungsi dasar manipulasi data berkelanjutan. |
| **GUI** | *Graphical User Interface* — Antarmuka grafis pengguna yang memungkinkan interaksi visual. |
| **Context-Sensitive Help** | Bantuan online yang menampilkan informasi relevan berdasarkan status/layar aplikasi yang sedang dibuka pengguna. |
| **Instructional Mode** | Metode penyajian dokumentasi berorientasi pada panduan alur kerja dan tutorial tugas pengguna. |
| **Reference Mode** | Metode penyajian dokumentasi berorientasi pada referensi cepat dan struktur acak (alfabetis). |

---

### 8.2 Sumber Informasi Terkait & Referensi
1. **IEEE Std 1063-2001**: *IEEE Standard for Software User Documentation*.
2. **IEEE/EIA 12207.1-1997**: *IEEE/EIA Guide for Information Technology — Software life cycle processes — Life cycle data*.
3. **Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS)**: Versi [vX.Y].
4. **Manual Instalasi Server & Infrastruktur**: Dokumen terpisah untuk tim Administrator Sistem.

---

## 9. INDEKS (INDEX) (Clause 5.7.3 & Annex B)

> *Panduan Indeksing: Disusun secara alfabetis. Menggunakan teknik double-posting dan merujuk pada nomor bab/halaman atau link elektronik.*

### A
* Aksesibilitas, 1.3, 3.2
* Akun Pengguna, 2.2, 3.3
* Alur Kerja Sistem, 2.1

### C
* Caution (Perhatian), 1.5, 4.1
* Context-Sensitive Help, 5.3, 7.2
* CRUD, 3.4, 8.1

### E
* Ekspor Data, 5.1
* Error Messages (Pesan Kesalahan), 4.9, 6.1
  * ERR-1001, 6.1
  * ERR-2004, 6.1

### H
* Hak Akses, 2.2
* Helpdesk, 1.1, 6.3

### I
* Indeks Elektronik, 9.1
* Instalasi Perangkat Lunak, 3.1
* Instructional Mode, 1.1, 4.1, 8.1

### K
* Kata Sandi, 3.3.1
* Konvensi Notasi, 1.4

### L
* Log-in / Log-off, 3.3
* Laporan Penjualan, 4.1, 7.1

### N
* Navigasi Online Help, 1.3, 7.1
* Note (Catatan), 1.5

### P
* Pintasan Keyboard (Shortcuts), 1.4, 5.3
* Prosedur Pemesanan, 4.1

### R
* Reference Mode, 1.1, 5.1, 8.1

### S
* Search Capability (Pencarian), 7.3

### T
* Tutorial Terpandu, 4.2
* Tooltips, 7.2

### W
* Warning (Peringatan Bahaya), 1.5, 3.1, 4.1
