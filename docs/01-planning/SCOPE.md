# System Requirements Specification (SyRS)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** IEEE Std 1233-1998 (System Requirements Specification)  
**Tautan Dokumen SRS:** [REQUIREMENTS.md](./REQUIREMENTS.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. PENDAHULUAN (INTRODUCTION)

### 1.1 Tujuan Sistem (System Purpose)
Sistem Informasi Rekapitulasi Pilkades Lombok Barat bertujuan menyediakan platform digital terpusat dan responsif (*mobile-first*) untuk mencatat, memverifikasi, dan merekapitulasi perolehan suara Pemilihan Kepala Desa (Pilkades) di tingkat Tempat Pemungutan Suara (TPS) pada seluruh desa peserta di Kabupaten Lombok Barat secara cepat, akurat, bebas duplikasi, dan dapat diaudit menggunakan bukti foto Formulir C1.

### 1.2 Ruang Lingkup Sistem (System Scope)
- **In-Scope:**
  - Pengelolaan data master kecamatan, desa (termasuk konfigurasi jumlah TPS per desa, maksimal 15 TPS), dan daftar calon beserta nomor urutnya.
  - Pengaturan sistem oleh Admin: jadwal/tanggal pelaksanaan Pilkades (pembukaan & penguncian otomatis masa input), tombol tutup/selesai pelaksanaan manual, serta pemilihan mode akses Operator (Username/Password, Kode PIN, atau Link Khusus Ber-Token).
  - Pengelolaan akun/kredensial Operator oleh Admin.
  - Input perolehan suara per TPS per Desa oleh Operator secara bertahap/live (*draft*) maupun final, disertai unggah foto bukti Form C1 dan penguncian setelah submit final.
  - Verifikasi, persetujuan, dan koreksi data suara/foto Form C1 oleh Admin.
  - Rekapitulasi suara tingkat TPS, tingkat Desa, dan penentuan pemenang per Desa dalam bentuk tabel dan grafik, dengan indikator status tegas (**Sementara** vs **Valid/Terverifikasi**) yang dapat dilihat oleh Admin maupun Publik.
- **Out-of-Scope:**
  - Pemungutan suara elektronik (*e-voting*) langsung oleh pemilih.
  - Pengelolaan daftar pemilih tetap (DPT) berbasis NIK kependudukan atau verifikasi biometrik pemilih.
  - Integrasi langsung ke sistem SIAK Kemendagri atau portal eksternal lainnya.

### 1.3 Definisi, Akronim, dan Singkatan (Definitions & Acronyms)
| Istilah / Singkatan | Definisi Lengkap |
|---|---|
| **SyRS** | *System Requirements Specification* (Spesifikasi Kebutuhan Tingkat Sistem) |
| **SRS** | *Software Requirements Specification* (Spesifikasi Kebutuhan Tingkat Perangkat Lunak) |
| **Pilkades** | Pemilihan Kepala Desa serentak di Kabupaten Lombok Barat |
| **TPS** | Tempat Pemungutan Suara di dalam wilayah suatu desa |
| **Form C1** | Dokumen berita acara dan sertifikat hasil penghitungan perolehan suara di TPS yang difoto sebagai bukti otentik |
| **Data Sementara** | Data suara yang sudah diinput/disubmit Operator namun belum diverifikasi dan disetujui oleh Admin |
| **Data Valid** | Data suara yang telah diperiksa kesesuaiannya terhadap Form C1 dan disetujui oleh Admin |

### 1.4 Referensi Dokumen (References)
- IEEE Std 1233-1998 (*IEEE Guide for Developing System Requirements Specifications*)
- IEEE Std 830-1998 (*IEEE Recommended Practice for Software Requirements Specifications*)
- Data Referensi Awal: `data/db_pilkades_2026.xlsx` (77 desa, 300 calon)
- `KB/standards/knowledge-base-ieee-1233-830.md`

### 1.5 Gambaran Umum Dokumen (Overview)
Dokumen ini menjabarkan konteks sistem, mode operasional, kapabilitas makro, kondisi terukur, batasan sistem, karakteristik pengguna, serta antarmuka sistem pada level arsitektural makro sebelum dirinci dalam dokumen SRS.

---

## 2. GAMBARAN UMUM SISTEM (GENERAL SYSTEM DESCRIPTION)

### 2.1 Konteks Sistem (System Context)
```mermaid
flowchart TD
    Admin["Admin Sistem"] <-->|"Kelola Master, Jadwal, Verifikasi C1, Rekap"| Sys["Sistem Rekapitulasi Pilkades Lobar"]
    Operator["Operator TPS / Desa"] <-->|"Input Suara Live/Fix & Unggah Foto C1"| Sys
    Publik["Masyarakat / Pimpinan (Publik)"] -->|"Lihat Rekap Sementara, Valid & Pemenang"| Sys
    Sys <-->|"Simpan Data Terstruktur & File Foto C1"| Storage["Basis Data & Penyimpanan Objek"]
```

### 2.2 Mode dan Status Sistem (System Modes and States)
- **Mode Persiapan (Pra-Pelaksanaan):** Tanggal saat ini belum memasuki tanggal pelaksanaan Pilkades (atau input belum dibuka). Form input Operator terkunci; Admin dapat mengelola master desa, calon, TPS, akun/PIN/token operator, dan jadwal.
- **Mode Aktif (Hari Pelaksanaan):** Tanggal saat ini sesuai tanggal pelaksanaan Pilkades dan status pelaksanaan masih terbuka. Operator dapat melakukan input live (`DRAFT`), mengunggah foto C1, dan melakukan `SUBMIT_FINAL`.
- **Mode Terkunci / Selesai (Pasca-Pelaksanaan):** Tanggal pelaksanaan telah lewat atau Admin menekan tombol "Selesaikan Pelaksanaan". Seluruh jalur input/perubahan oleh Operator terkunci permanen. Admin tetap dapat menyelesaikan verifikasi tertunda dan melihat/mengekspor rekap.

### 2.3 Kapabilitas Utama Sistem (Major System Capabilities)
- **CAP-01 (Manajemen Data Master):** Sistem harus mampu mengelola data kecamatan, desa (beserta jumlah TPS 1–15), dan daftar calon per desa beserta nomor urut.
- **CAP-02 (Kontrol Jadwal & Mode Akses):** Sistem harus mampu mengunci/membuka akses input berdasarkan tanggal pelaksanaan serta mendukung konfigurasi mode akses Operator (Username/Password, PIN, atau Link Khusus Ber-Token).
- **CAP-03 (Input Suara & Unggah C1 Anti-Duplikasi):** Sistem harus mampu menerima input perolehan suara secara bertahap (*draft*) maupun final per TPS unik disertai unggahan foto bukti Form C1, tanpa memungkinkan pengiriman data ganda untuk TPS yang sama.
- **CAP-04 (Verifikasi & Koreksi Admin):** Sistem harus mampu memfasilitasi Admin untuk memeriksa kesesuaian angka input dengan foto Form C1, menyetujui data menjadi valid, atau mengoreksi angka/foto jika ditemukan kekeliruan.
- **CAP-05 (Rekapitulasi & Visualisasi Transparan):** Sistem harus mampu menghitung total suara per calon per desa, menentukan peringkat/pemenang per desa, dan menampilkannya dalam bentuk tabel dan grafik dengan pemisahan status **Sementara** vs **Valid**.

### 2.4 Kondisi Operasional Utama (Major System Conditions)
- **COND-01 (Skala Data Master):** Sistem harus mampu menampung sedikitnya 77 desa, maksimal 15 TPS per desa (hingga ~1.155 TPS), dan 300+ calon kepala desa secara bersamaan.
- **COND-02 (Beban Konkurensi Hari-H):** Sistem harus tetap responsif saat ratusan operator lapangan mengakses dari perangkat seluler pada waktu penghitungan suara secara bersamaan.
- **COND-03 (Kualitas Bukti Foto):** Sistem harus mendukung unggahan foto Form C1 dari kamera ponsel dengan mekanisme validasi ukuran/format agar tetap terbaca saat diverifikasi Admin.

### 2.5 Batasan Sistem Utama (Major System Constraints)
- **CONST-01 (Platform & Infrastruktur):** Aplikasi dibangun menggunakan Next.js, Supabase (database PostgreSQL & object storage), dan di-deploy pada Vercel.
- **CONST-02 (Desain Mobile-First):** Antarmuka Operator wajib dioptimalkan untuk layar ponsel (*mobile-first*) dengan koneksi seluler yang mungkin fluktuatif.
- **CONST-03 (Integritas & Keamanan Data):** Akses publik hanya bersifat baca (*read-only*) pada data agregat/rekap; manipulasi data suara hanya dapat dilakukan oleh Operator terautentikasi (saat jadwal aktif & sebelum submit final) dan Admin.

### 2.6 Karakteristik Pengguna (User Characteristics)
| Kelompok Pengguna | Tingkat Keahlian Teknis | Frekuensi Penggunaan | Peran / Tanggung Jawab Utama |
|---|---|---|---|
| **Admin** | Menengah – Mahir | Pra-hari-H, Hari-H, Pasca-hari-H | Pengaturan jadwal & mode akses, input master desa/calon/operator, verifikasi & koreksi C1, menutup pelaksanaan |
| **Operator (TPS/Desa)** | Pemula – Menengah | Intensif pada Hari-H | Menginput suara per calon per TPS secara live/fix, mengunggah foto C1, dan melakukan submit final |
| **Publik / Pimpinan** | Pemula – Menengah | Hari-H & Pasca-hari-H | Memantau rekapitulasi suara sementara/valid dan daftar pemenang per desa |

### 2.7 Asumsi dan Ketergantungan (Assumptions & Dependencies)
- **Asumsi:** Perangkat Operator memiliki kamera dan koneksi internet saat mengirim data dan foto C1; zona waktu acuan pelaksanaan adalah WITA (UTC+8, Kabupaten Lombok Barat).
- **Ketergantungan:** Ketersediaan layanan cloud Vercel dan Supabase selama masa persiapan dan hari pelaksanaan Pilkades.

### 2.8 Skenario Operasional (Operational Scenarios)
1. **Persiapan:** Admin mengimpor/menginput daftar desa (beserta jumlah TPS masing-masing, 1–15), daftar calon, menentukan tanggal pelaksanaan, serta memilih mode akses Operator (Password, PIN, atau Link Ber-Token).
2. **Hari Pelaksanaan:** Sistem otomatis membuka form input karena tanggal hari ini (WITA) sama dengan tanggal pelaksanaan. Operator mengakses via HP, memilih Desa dan TPS, lalu menginput suara sementara (`DRAFT`) secara berkala.
3. **Finalisasi TPS:** Penghitungan selesai; Operator melengkapi angka suara final, memotret/mengunggah Form C1, dan menekan **Submit Final**. Data TPS tersebut langsung terkunci bagi Operator.
4. **Verifikasi Admin:** Admin membuka antrean verifikasi, membandingkan angka suara dengan foto Form C1, lalu menyetujui (**Valid**) atau mengoreksi jika ada kekeliruan sebelum menyetujui.
5. **Rekap & Penutupan:** Publik dan Admin memantau tabel/grafik perolehan suara dan pemenang per desa (dengan status *Sementara* vs *Valid*). Setelah selesai, Admin menekan tombol **Selesaikan Pelaksanaan** (atau waktu berakhir otomatis) sehingga seluruh input Operator terkunci permanen.

---

## 3. KAPABILITAS, KONDISI, DAN BATASAN DETAIL

### 3.1 Karakteristik Performa Sistem (System Performance)
- **Waktu Respon:** Pemuatan halaman rekap dan pengiriman data input suara (di luar ukuran upload gambar besar) ditargetkan di bawah 2 detik pada jaringan 4G standar.
- **Ketersediaan (Availability):** Target uptime $\ge 99.5\%$ selama periode hari pelaksanaan Pilkades.

### 3.2 Keamanan Sistem Tingkat Makro (System Security)
- Isolasi hak akses berdasarkan peran (*Role-Based Access Control*) antara Publik, Operator, dan Admin.
- Validasi jadwal dan status penguncian TPS wajib ditegakkan di sisi server/database, bukan hanya di tampilan antarmuka.

### 3.3 Manajemen Informasi & Integritas Data
- Setiap entitas rekap TPS memiliki kunci unik `(desa_id, nomor_tps)` untuk menjamin nol duplikasi.
- Setiap perubahan status, submit, koreksi Admin, dan verifikasi mencatat waktu (*timestamp*) dan identitas aktor (*audit trail*).

---

## 4. ANTARMUKA SISTEM (SYSTEM INTERFACES)

### 4.1 Antarmuka Pengguna (User Interfaces)
- Desain responsif *mobile-first* untuk seluruh halaman (Operator, Admin, dan Rekap Publik), dengan ukuran tombol dan kolom input ramah sentuhan jari di layar HP.

### 4.2 Antarmuka Perangkat Lunak Eksternal (Software Interfaces)
- Antarmuka ke layanan basis data relasional, autentikasi, dan penyimpanan file gambar terkelola (Supabase).

### 4.3 Antarmuka Komunikasi (Communication Interfaces)
- Seluruh pertukaran data antara peramban pengguna dan server wajib menggunakan protokol HTTPS terenkripsi (TLS).
