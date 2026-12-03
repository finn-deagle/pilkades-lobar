# Software Requirements Specification (SRS)

**Nama Produk:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** IEEE Std 830-1998 (Recommended Practice for Software Requirements Specifications)  
**Dokumen Induk (SyRS):** [SCOPE.md](./SCOPE.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. PENDAHULUAN (INTRODUCTION)

### 1.1 Tujuan Dokumen (Purpose)
Dokumen ini menetapkan spesifikasi kebutuhan perangkat lunak terperinci untuk **Sistem Informasi Rekapitulasi Pilkades Lombok Barat**. Dokumen ini menjadi acuan kontrak teknis untuk tahap arsitektur sistem (Stage 2), perencanaan implementasi (Stage 3), pembangunan fitur (Stage 5), dan pengujian jaminan mutu (Stage 6).

### 1.2 Ruang Lingkup Perangkat Lunak (Scope)
Aplikasi web responsif (*mobile-first*) untuk manajemen data master Pilkades (Desa, TPS 1–20, Calon), pengaturan jadwal & mode akses Operator, penginputan suara per TPS (live *draft* dan final + unggah foto Form C1), verifikasi dan koreksi oleh Admin, serta rekapitulasi suara dan penentuan pemenang per desa untuk Admin dan Publik.

### 1.3 Definisi, Akronim, dan Singkatan (Definitions)
| Akronim / Istilah | Definisi |
|---|---|
| **SRS** | *Software Requirements Specification* |
| **TPS** | Tempat Pemungutan Suara (1 s.d. maksimal 20 per desa) |
| **Form C1** | Dokumen berita acara hasil penghitungan suara di TPS |
| **WITA** | Waktu Indonesia Tengah (UTC+8), acuan zona waktu Kabupaten Lombok Barat |
| **Draft** | Status input suara sementara oleh Operator yang masih dapat diperbarui sebelum Submit Final |
| **Submit Final** | Tindakan penguncian data suara TPS + foto C1 oleh Operator agar masuk antrean verifikasi Admin |

### 1.4 Referensi (References)
- Dokumen SyRS: `docs/01-planning/SCOPE.md`
- Dokumen Context of Use: `docs/01-planning/CONTEXT_OF_USE.md`
- Data Referensi Awal: `data/db_pilkades_2026.xlsx`
- Knowledge Base: `KB/standards/knowledge-base-ieee-1233-830.md`
- IEEE Std 830-1998

### 1.5 Ikhtisar Dokumen (Overview)
Bagian 2 menjelaskan gambaran umum produk, peran pengguna, batasan platform, dan asumsi; Bagian 3 merinci kebutuhan antarmuka, fungsional, non-fungsional, keamanan, dan aturan bisnis; Bagian 4 menyajikan matriks keterlacakan awal.

---

## 2. GAMBARAN UMUM PRODUK (OVERALL DESCRIPTION)

### 2.1 Perspektif Produk (Product Perspective)
Aplikasi web mandiri yang diakses melalui peramban ponsel maupun desktop, terhubung ke layanan basis data dan penyimpanan file terkelola.

### 2.2 Ringkasan Fungsi Utama (Product Functions)
1. Pengelolaan Data Master (Kecamatan, Desa dengan jumlah TPS 1–20, Daftar Calon & Nomor Urut, serta impor awal dari data referensi).
2. Pengaturan Sistem (Tanggal Pelaksanaan Pilkades, Penutupan Pelaksanaan Manual, dan Pemilihan Mode Akses Operator: Username/Password, PIN, atau Link Ber-Token).
3. Manajemen Pengguna & Kredensial Operator.
4. Input Suara Live (`DRAFT`) & Submit Final + Unggah Foto Form C1 oleh Operator (Anti-Duplikasi per Desa + TPS).
5. Verifikasi, Persetujuan, & Koreksi Data TPS oleh Admin.
6. Rekapitulasi Suara, Grafik, & Daftar Pemenang per Desa (dengan status tegas *Sementara* vs *Valid*) untuk Admin dan Publik.

### 2.3 Karakteristik Pengguna & Peran (User Characteristics & Roles)
- **Admin:** Memiliki akses penuh ke pengaturan sistem, manajemen data master, manajemen operator, verifikasi & koreksi suara/C1, penutupan masa input, serta ekspor/lihat rekap.
- **Operator:** Memiliki akses ke halaman input suara & unggah foto C1 untuk TPS yang masih berstatus terbuka/draft pada hari pelaksanaan yang aktif.
- **Publik:** Memiliki akses baca (*read-only*) ke halaman dasbor rekapitulasi suara dan pemenang per desa tanpa perlu login.

### 2.4 Batasan Desain & Implementasi (Design Constraints)
- **Bebas Desain Internal:** Spesifikasi kebutuhan ini tidak mendikte struktur tabel/kelas/algoritma internal sebelum Stage 2.
- **Target Platform:** Web app responsif *mobile-first* dibangun dengan Next.js, Supabase, dan di-deploy di Vercel.
- **Zona Waktu:** Seluruh pengecekan tanggal pelaksanaan menggunakan zona waktu WITA (UTC+8).

### 2.5 Asumsi dan Dependensi (Assumptions and Dependencies)
- Koneksi internet tersedia pada perangkat Operator saat menyimpan draft dan mengunggah foto Form C1.
- Perangkat Operator mendukung pengambilan/pemilihan file gambar (JPG/PNG/WebP).

### 2.6 Kebutuhan yang Ditunda (Apportioning of Requirements)
- Fitur *offline-first* penuh dengan sinkronisasi latar belakang (IndexedDB) ditunda ke rilis V2 apabila dibutuhkan.
- Ekspor laporan PDF bertanda tangan elektronik ditunda ke rilis V2.

---

## 3. KEBUTUHAN KHUSUS (SPECIFIC REQUIREMENTS)

### 3.1 Antarmuka Eksternal (External Interface Requirements)

#### 3.1.1 Antarmuka Pengguna (User Interfaces - `SRS-INT-UI`)
| ID | Deskripsi Kebutuhan Antarmuka | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
|---|---|---|---|
| `SRS-INT-001` | Antarmuka aplikasi wajib mengadopsi tata letak responsif *mobile-first* yang optimal pada layar ponsel (mulai lebar 360px) maupun desktop. | Essential | Seluruh form input, tabel rekap, dan tombol aksi tampil rapi tanpa *horizontal overflow* di layar 360px dan 1280px. |
| `SRS-INT-002` | Antarmuka Operator menampilkan identitas Desa, pilihan TPS (1 s.d. jumlah TPS desa tersebut), daftar calon berurutan sesuai nomor urut, dan status TPS secara jelas. | Essential | Operator dapat membedakan status `BELUM_DIISI`, `DRAFT`, `MENUNGGU_VERIFIKASI`, dan `TERVERIFIKASI` secara visual. |
| `SRS-INT-003` | Antarmuka Rekapitulasi menampilkan tabel dan grafik perolehan suara serta daftar pemenang per desa dengan badge status **Sementara** vs **Valid**. | Essential | Grafik dan tabel memperbarui tampilan sesuai filter desa/kecamatan dan mencantumkan label status data dengan jelas. |

#### 3.1.2 Antarmuka Perangkat Lunak & API (`SRS-INT-SW`)
| ID | Deskripsi Kebutuhan API / Software Interface | Prioritas | Kriteria Penerimaan |
|---|---|---|---|
| `SRS-INT-010` | Sistem menyediakan antarmuka penyimpanan file gambar terkelola untuk bukti foto Form C1. | Essential | Foto C1 tersimpan aman dan dapat ditampilkan ulang di halaman verifikasi Admin. |

---

### 3.2 Kebutuhan Fungsional (Functional Requirements - `SRS-FNC-xxx`)

#### Modul 1: Manajemen Data Master & Pengguna
| ID | Kebutuhan Fungsional | Prioritas | Input | Proses / Logika Sistem | Output / Respons | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `SRS-FNC-001` | **Kelola Data Desa & Jumlah TPS** | Essential | Nama Kecamatan, Nama Desa, Jumlah TPS (1–20) | Admin menambah, mengubah, atau menghapus data desa; sistem memvalidasi jumlah TPS berada pada rentang 1 s.d. 20. | Data desa dan batas TPS tersimpan. | Desa dengan `jumlah_tps = 5` hanya memunculkan pilihan TPS 1 s.d. TPS 5 pada form input. |
| `SRS-FNC-002` | **Kelola Data Calon & Nomor Urut** | Essential | Desa, Nomor Urut, Nama Calon | Admin menambah, mengubah, atau menghapus calon per desa; sistem mencegah nomor urut ganda dalam satu desa. | Daftar calon terurut berdasarkan nomor urut per desa. | Calon tampil sesuai desa yang dipilih dan terurut 1, 2, 3, dst. |
| `SRS-FNC-003` | **Kelola Kredensial Operator** | Essential | Nama Operator, Penugasan Desa & Nomor TPS (opsional lintas TPS), Username/Password, Kode PIN, dan/atau Token Link | Admin membuat, men-generate otomatis per TPS, mengaktifkan/menonaktifkan, atau mereset kredensial Operator sesuai mode akses yang didukung. | Akun/PIN/Link Khusus Operator TPS siap digunakan. | Operator TPS hanya dapat mengakses TPS yang ditugaskan kepadanya (atau lintas TPS jika tidak dibatasi). |

#### Modul 2: Pengaturan Sistem & Kontrol Jadwal
| ID | Kebutuhan Fungsional | Prioritas | Input | Proses / Logika Sistem | Output / Respons | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `SRS-FNC-010` | **Pengaturan Tanggal Pelaksanaan** | Essential | Tanggal pelaksanaan Pilkades (WITA) | Admin menyimpan tanggal pelaksanaan aktif. Sistem membandingkan tanggal hari ini (WITA) dengan tanggal pelaksanaan pada setiap permintaan input Operator. | Status jadwal: `TERBUKA` jika tanggal cocok dan belum ditutup; `TERKUNCI` jika tidak cocok. | Jika tanggal hari ini $\neq$ tanggal pelaksanaan, seluruh form & endpoint input Operator menolak pengiriman data. |
| `SRS-FNC-011` | **Tutup Pelaksanaan Manual** | Essential | Aksi tombol "Selesaikan / Tutup Pelaksanaan" oleh Admin | Admin mengonfirmasi penutupan masa pelaksanaan secara langsung meski tanggal hari ini masih sama. | Status sistem berubah menjadi `SELESAI / TERKUNCI`. | Segera setelah Admin menutup pelaksanaan, Operator tidak dapat menyimpan draft maupun submit final lagi. |
| `SRS-FNC-012` | **Konfigurasi Mode Akses Operator** | Essential | Pilihan mode akses aktif: `PASSWORD`, `PIN`, `MAGIC_LINK`, atau `KOMBINASI` | Admin memilih metode akses Operator yang diizinkan pada pengaturan sistem. | Halaman akses Operator menyesuaikan form/mekanisme masuk sesuai mode aktif. | Ketika Admin mengubah mode ke `PIN`, Operator cukup memasukkan Nama/Pilih Operator + PIN untuk masuk. |

#### Modul 3: Input Suara & Unggah Form C1 (Operator)
| ID | Kebutuhan Fungsional | Prioritas | Input | Proses / Logika Sistem | Output / Respons | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `SRS-FNC-020` | **Input Suara Live (`DRAFT`)** | Essential | Desa, Nomor TPS, Nama Operator, Perolehan suara tiap calon ($\ge 0$) | Sistem memeriksa jadwal aktif & status TPS belum disubmit final; menyimpan/memperbarui baris data unik `(desa_id, nomor_tps)` dengan status `DRAFT`. | Data draft tersimpan dan dapat diperbarui ulang oleh Operator tanpa membuat baris duplikat. | Input berulang 3 kali pada TPS yang sama tetap menghasilkan tepat 1 record TPS dengan angka terbaru. |
| `SRS-FNC-021` | **Unggah Bukti Foto Form C1** | Essential | File foto Form C1 (JPG/PNG/WebP) | Sistem memvalidasi format & ukuran file, mengompresi jika perlu di klien, dan menyimpan foto ke storage terhubung ke record TPS terkait. | Preview foto tampil dan URL/path foto terikat pada data TPS. | File non-gambar ditolak; gambar valid tersimpan dan dapat dibuka oleh Admin. |
| `SRS-FNC-022` | **Submit Final & Penguncian Operator** | Essential | Konfirmasi Submit Final pada TPS yang sudah memiliki input suara dan foto Form C1 | Sistem memvalidasi kelengkapan angka suara seluruh calon pada desa tersebut dan keberadaan foto C1, lalu mengubah status menjadi `MENUNGGU_VERIFIKASI`. | Data TPS terkunci (*read-only*) bagi Operator; notifikasi sukses tampil. | Setelah Submit Final, tombol edit/simpan untuk TPS tersebut tidak tersedia dan ditolak server bagi Operator. |

#### Modul 4: Verifikasi & Koreksi (Admin)
| ID | Kebutuhan Fungsional | Prioritas | Input | Proses / Logika Sistem | Output / Respons | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `SRS-FNC-030` | **Verifikasi & Persetujuan Data TPS** | Essential | Pilihan TPS berstatus `MENUNGGU_VERIFIKASI`, aksi "Setujui (Valid)" | Admin memeriksa foto Form C1 dan angka suara, lalu menyetujui data. Sistem mengubah status menjadi `TERVERIFIKASI`, mencatat ID Admin dan waktu verifikasi. | Status TPS berubah menjadi `TERVERIFIKASI` (Data Valid). | Total suara terverifikasi di rekap desa langsung bertambah sesuai angka TPS yang disetujui. |
| `SRS-FNC-031` | **Koreksi Suara / Foto C1 oleh Admin** | Essential | Koreksi angka perolehan suara calon dan/atau unggah ulang foto C1 yang benar oleh Admin | Admin mengubah angka suara atau mengganti foto C1 pada TPS yang keliru, mencatat riwayat koreksi (*audit log*), lalu dapat langsung menyetujuinya. | Data suara/foto C1 diperbarui oleh Admin dan tercatat di log audit. | Angka rekap desa langsung mencerminkan angka koreksi Admin yang sesuai Form C1. |

#### Modul 5: Rekapitulasi & Daftar Pemenang
| ID | Kebutuhan Fungsional | Prioritas | Input | Proses / Logika Sistem | Output / Respons | Kriteria Verifikasi |
|---|---|---|---|---|---|---|
| `SRS-FNC-040` | **Rekapitulasi Perolehan Suara per Desa & TPS** | Essential | Filter Kecamatan / Desa / Status Verifikasi | Sistem mengagregasi suara per calon per desa dengan memisahkan agregat **Terverifikasi (Valid)** dan **Total Masuk Termasuk Sementara**. | Tabel rincian per TPS & rekap desa tampil dengan indikator status yang jelas. | Jumlah suara pada tabel rekap desa tepat sama dengan penjumlahan suara seluruh TPS di desa tersebut. |
| `SRS-FNC-041` | **Daftar Pemenang per Desa & Grafik** | Essential | Data agregasi suara per calon per desa | Sistem mengurutkan calon berdasarkan total suara tertinggi per desa; menandai pemenang **Sementara** (jika belum semua TPS terverifikasi) atau **Valid/Final** (jika seluruh TPS desa terverifikasi). | Tabel daftar pemenang 77 desa dan grafik batang/perbandingan suara per desa. | Desa yang seluruh TPS-nya terverifikasi menampilkan pemenang berstatus Valid; yang belum menampilkan status Sementara. |

---

### 3.3 Kebutuhan Non-Fungsional & Kinerja (`SRS-NFR-xxx`)

| ID | Kategori | Deskripsi Kebutuhan Terukur | Kriteria Verifikasi |
|---|---|---|---|
| `SRS-NFR-001` | **Performa / Latensi** | Pemuatan halaman rekap dan penyimpanan data suara TPS ditargetkan selesai dalam $\le 2\text{ detik}$ pada koneksi 4G standar. | Pengujian waktu respon API dan render halaman menggunakan DevTools / Lighthouse. |
| `SRS-NFR-002` | **Skalabilitas Data** | Sistem mendukung minimal 77 desa, 1.540 TPS (77 × 20), dan 300+ calon secara konsisten tanpa degradasi query rekap. | Pengujian beban dengan data simulasi penuh 77 desa dan seluruh TPS. |
| `SRS-NFR-003` | **Keandalan & Anti-Duplikasi** | Pengiriman ganda akibat klik berulang (*double-tap*) atau jaringan lambat tidak boleh menciptakan baris TPS duplikat. | Uji kirim paralel / klik ganda pada form submit menghasilkan tetap 1 record unik `(desa_id, nomor_tps)`. |

---

### 3.4 Kebutuhan Keamanan & Akses (`SRS-SEC-xxx`)

| ID | Deskripsi Kebutuhan Keamanan | Kriteria Verifikasi |
|---|---|---|
| `SRS-SEC-001` | Validasi dan sanitasi seluruh input angka suara ($\ge 0$, integer), ID desa/TPS, dan tipe file upload (hanya gambar valid) di sisi server. | Uji kirim nilai negatif, string injeksi, dan file non-gambar ditolak oleh server dengan HTTP 400. |
| `SRS-SEC-002` | Autentikasi Admin wajib menggunakan kredensial terenkripsi dengan sesi aman; akses Operator mendukung mode Password, PIN (ter-hash), dan Token Link unik (ter-hash/signed) yang dapat dicabut Admin. | Uji akses tanpa sesi/token valid ditolak dengan HTTP 401/403. |
| `SRS-SEC-003` | Penegakan otorisasi RBAC & penguncian jadwal/status di level server & basis data (Row Level Security), sehingga Operator tidak bisa mengubah data TPS yang sudah `MENUNGGU_VERIFIKASI` / `TERVERIFIKASI` atau saat jadwal terkunci. | Uji panggil API update langsung oleh Operator setelah Submit Final atau di luar jadwal ditolak dengan HTTP 403. |

---

### 3.5 Aturan Bisnis (Business Rules - `BR-xxx`)

| ID Aturan | Nama Aturan Bisnis | Deskripsi Logika Aturan |
|---|---|---|
| `BR-001` | **Kunci Jadwal Pelaksanaan** | Operator hanya dapat membuat/mengubah `DRAFT` dan melakukan `SUBMIT_FINAL` jika `tanggal_hari_ini (WITA) == tanggal_pelaksanaan` DAN `status_pelaksanaan == TERBUKA`. |
| `BR-002` | **Keunikan Data TPS** | Hanya boleh ada tepat 1 record rekapitulasi untuk setiap pasangan `(desa_id, nomor_tps)`. |
| `BR-003` | **Syarat Wajib Submit Final** | Operator tidak dapat melakukan `SUBMIT_FINAL` sebelum seluruh calon di desa tersebut terisi angka suaranya ($\ge 0$) dan foto bukti Form C1 telah terunggah. |
| `BR-004` | **Kejujuran Status Rekap Publik** | Rekapitulasi publik wajib membedakan secara visual antara suara **Valid (Terverifikasi Admin)** dan **Sementara (Draft/Menunggu Verifikasi)**. |

---

## 4. MATRIKS KETERLACAKAN AWAL (TRACEABILITY MATRIX BASELINE)

| ID Kebutuhan SRS | Sumber di SyRS (`SCOPE.md`) | Modul Arsitektur (Stage 2) | Rencana Pengujian QA (Stage 6) |
|---|---|---|---|
| `SRS-FNC-001`, `SRS-FNC-002`, `SRS-FNC-003` | `CAP-01` | *Pending Stage 2* | *Pending Stage 6* |
| `SRS-FNC-010`, `SRS-FNC-011`, `SRS-FNC-012` | `CAP-02` | *Pending Stage 2* | *Pending Stage 6* |
| `SRS-FNC-020`, `SRS-FNC-021`, `SRS-FNC-022` | `CAP-03` | *Pending Stage 2* | *Pending Stage 6* |
| `SRS-FNC-030`, `SRS-FNC-031` | `CAP-04` | *Pending Stage 2* | *Pending Stage 6* |
| `SRS-FNC-040`, `SRS-FNC-041` | `CAP-05` | *Pending Stage 2* | *Pending Stage 6* |
| `SRS-NFR-001` – `SRS-NFR-003` | `COND-01`, `COND-02`, `COND-03` | *Pending Stage 2* | *Pending Stage 6* |
| `SRS-SEC-001` – `SRS-SEC-003` | `CONST-03` | *Pending Stage 2* | *Pending Stage 6* |
