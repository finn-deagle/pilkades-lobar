# UI/UX Design Specification (ISO 9241-210 & ISO 9241-110 Standard)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** ISO 9241-210:2010 (Human-Centred Design) & ISO 9241-110:2020 (Dialogue Principles)  
**Dokumen Konteks (Stage 1):** [CONTEXT_OF_USE.md](../01-planning/CONTEXT_OF_USE.md)  
**Dokumen Arsitektur Teknis:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. PENDAHULUAN & PENERAPAN PRINSIP DIALOG (ISO 9241-110)

Desain antarmuka menganut pendekatan **Mobile-First (360px–430px sebagai basis utama)** yang secara progresif meluas ke layout tablet/desktop Admin:

1. **Kesesuaian untuk Tugas (Suitability for task):** Form input Operator hanya menampilkan pilihan Desa, Grid TPS (`1..tps_count`), angka suara calon berurutan, dan unggah foto Form C1 tanpa elemen dekoratif yang mengganggu.
2. **Kejelasan Mandiri (Self-descriptiveness):** Setiap TPS memiliki badge status warna dan teks eksplisit (`Belum Diisi`, `Draft`, `Menunggu Verifikasi`, `Terverifikasi`). Halaman rekap membedakan tegas label **Data Sementara** dan **Data Valid**.
3. **Kesesuaian dengan Ekspektasi (Conformity with user expectations):** Tombol utama berada di bagian bawah layar yang mudah dijangkau ibu jari (*thumb zone*), dengan papan ketik angka otomatis (`inputMode="numeric"`) saat mengetik suara.
4. **Kemudahan Dipelajari (Suitability for learning):** Tata letak 3 langkah konsisten di Portal Operator (*1. Pilih Desa $\to$ 2. Pilih TPS $\to$ 3. Input Suara & Foto C1*).
5. **Dapat Dikendalikan (Controllability):** Operator bebas memperbarui angka berkali-kali melalui tombol **Simpan Draft** sebelum memutuskan menekan **Submit Final**.
6. **Toleransi Kesalahan (Error tolerance):** Validasi dini mencegah submit final tanpa foto C1, serta dialog konfirmasi modal mencegah penguncian data TPS secara tidak sengaja.
7. **Kesesuaian Personalisasi (Suitability for individualization):** Filter cepat berdasarkan Kecamatan, pencarian nama Desa, serta peralihan tampilan Tabel vs Grafik pada halaman rekapitulasi.

---

## 2. ARSITEKTUR INFORMASI & SITEMAP (INFORMATION ARCHITECTURE)

```mermaid
flowchart TD
    Root["Pilkades Lobar Web App (Mobile-First)"]
    Root --> Public["Portal Rekap Publik (/)\n- Ringkasan & Status Jadwal\n- Daftar Pemenang per Desa\n- Detail & Grafik Desa (/desa/[id])"]
    Root --> Operator["Portal Operator (/operator)\n- Akses Adaptif (PIN / Password / Magic Link)\n- Pilih Desa & Grid TPS (1..tps_count)\n- Form Input Live (Draft) & Upload C1\n- Submit Final (Terkunci)"]
    Root --> Admin["Portal Admin (/admin)\n- Login Admin\n- Antrean Verifikasi FIFO & Auto-Next (/admin)\n- Monitoring Matriks 77 Desa (/admin?tab=monitoring)\n- Master Desa, TPS, Calon & Import Excel\n- Manajemen Operator (PIN/Pass/Link)\n- Pengaturan Jadwal, Mode Akses & Tutup Pilkades"]
```

---

## 3. ALUR NAVIGASI LAYAR (SCREEN NAVIGATION FLOW)

```mermaid
flowchart LR
    OpLogin["Akses Operator (PIN / Password / Magic Link)"] -->|"Jadwal Terbuka"| OpSelect["Pilih Desa & Grid TPS"]
    OpLogin -->|"Jadwal Terkunci"| OpLocked["Banner Jadwal Terkunci (Read-Only)"]
    OpSelect -->|"Klik TPS Belum Diisi / Draft"| OpForm["Form Input Suara & Foto C1"]
    OpForm -->|"Klik Simpan Draft"| OpSelect
    OpForm -->|"Klik Submit Final & Konfirmasi"| OpReadOnly["Status Menunggu Verifikasi (Terkunci)"]
    AdminLogin["Login Admin"] --> AdminQueue["Inbox Verifikasi Live (Badge + Toast)"]
    AdminLogin --> AdminMatrix["Monitoring Matriks 77 Desa"]
    AdminQueue -->|"Pilih TPS / Auto-Next"| AdminVerify["Viewer Foto C1 + Koreksi/Setujui"]
    AdminMatrix -->|"Klik Kotak TPS Menunggu"| AdminVerify
    AdminVerify -->|"Setujui & Lanjut"| AdminQueue
```

---

## 4. TATA LETAK & WIREFRAMES PER LAYAR (MOBILE-FIRST & DESKTOP)

### 4.1 Layar 1: Rekap Publik & Daftar Pemenang per Desa (`/`) — Mobile (375px)
- **Target Pengguna:** Publik, Pimpinan, dan Admin
- **Tujuan Layar:** Menampilkan rekapitulasi suara dan pemenang per desa dengan pemisahan status **Valid** vs **Sementara** secara transparan.

```text
+---------------------------------------+
| PILKADES LOBAR 2026    [Input] [Admin]|
+---------------------------------------+
| Status: HARI PELAKSANAAN AKTIF (WITA) |
| Progres: 42/77 Desa Masuk             |
| TPS Terverifikasi: 185 / 512 TPS      |
+---------------------------------------+
| [Cari Desa / Kecamatan...           ] |
| [Kecamatan: Semua v] [Status: Semua v]|
| [Tab: Daftar Pemenang] [Tab: Grafik]  |
+---------------------------------------+
| DESA LINGSAR - Kec. Lingsar           |
| [BADGE HIJAU: VALID (5/5 TPS)]        |
| Pemenang: #3 Sahyan (1.100 suara)     |
| ------------------------------------- |
| #1 H. Basarudin        1.000 (31.2%)  |
| #2 H. Muh. Abdul Hadi    500 (15.6%)  |
| #3 Sahyan              1.100 (34.4%)  |
| [Lihat Grafik & Rincian TPS ->]       |
+---------------------------------------+
| DESA PETELUAN INDAH - Kec. Lingsar    |
| [BADGE KUNING: SEMENTARA (2/6 TPS)]   |
| Unggul Sementara: #1 Suhaemi (420)    |
| Valid: 2 TPS | Belum Verif: 1 Draft   |
| [Lihat Grafik & Rincian TPS ->]       |
+---------------------------------------+
```

### 4.2 Layar 2: Portal Akses Operator (`/operator/login`) — Mobile (375px)
- **Target Pengguna:** Operator Lapangan
- **Tujuan Layar:** Menyediakan antarmuka login yang otomatis menyesuaikan `operator_auth_mode` dari pengaturan Admin.

```text
+---------------------------------------+
| <- Kembali ke Rekap                   |
|                                       |
| PORTAL OPERATOR TPS / DESA            |
| Jadwal Pilkades: 10 Des 2026 (WITA)   |
| [STATUS HIJAU: INPUT SEDANG DIBUKA]   |
| *(Jika tutup: BANNER MERAH TERKUNCI)* |
+---------------------------------------+
| (Tampil sesuai mode aktif Admin:)     |
|                                       |
| -- Mode PIN --                        |
| Kode Operator : [ OP-LINGSAR-01     ] |
| PIN (6 Digit) : [ * * * * * *       ] |
| [        MASUK KE FORM INPUT        ] |
|                                       |
| -- atau Mode Username & Password --   |
| Username      : [                   ] |
| Password      : [                   ] |
| [              MASUK                ] |
|                                       |
| -- Info Mode Link Khusus --           |
| Gunakan tautan resmi dari Admin Desa. |
+---------------------------------------+
```

### 4.3 Layar 3: Pemilih Desa & Grid Status TPS (`/operator`) — Mobile (375px)
- **Target Pengguna:** Operator Lapangan
- **Tujuan Layar:** Jika Operator terikat ke 1 TPS spesifik (`village_id` + `tps_number`), layar otomatis mengarah ke Desa & TPS tugasnya (atau hanya menampilkan TPS tersebut) tanpa risiko salah pilih TPS. Jika lintas TPS, Operator memilih Desa dan TPS (`1..tps_count`).

```text
+---------------------------------------+
| Halo, Firman                 [Keluar] |
| Status Jadwal: TERBUKA (10 Des 2026)  |
+---------------------------------------+
| 1. PILIH DESA                         |
| [ Kec. Lingsar - Desa Lingsar     v ] |
+---------------------------------------+
| 2. PILIH TPS (Total: 5 TPS)           |
| +--------+  +--------+  +--------+    |
| | TPS 1  |  | TPS 2  |  | TPS 3  |    |
| |[VALID] |  |[MENUNG]|  |[DRAFT] |    |
| +--------+  +--------+  +--------+    |
| +--------+  +--------+                |
| | TPS 4  |  | TPS 5  |                |
| |[KOSONG]|  |[KOSONG]|                |
| +--------+  +--------+                |
+---------------------------------------+
| Ketuk TPS berstatus KOSONG atau DRAFT |
| untuk mulai/melanjutkan input suara.  |
+---------------------------------------+
```

### 4.4 Layar 4: Form Input Suara Live & Unggah C1 (`/operator`) — Mobile (375px)
- **Target Pengguna:** Operator Lapangan
- **Tujuan Layar:** Input angka suara per calon secara nyaman dengan satu tangan, unggah/foto Form C1, simpan draft, atau submit final.

```text
+---------------------------------------+
| <- Daftar TPS   DESA LINGSAR - TPS 3  |
| Status: [KUNING: DRAFT (Bisa Diubah)] |
+---------------------------------------+
| INPUT PEROLEHAN SUARA CALON           |
|                                       |
| +-----------------------------------+ |
| | No. 1 | H. Basarudin              | |
| | Suara: [       1000             ] | |
| +-----------------------------------+ |
| +-----------------------------------+ |
| | No. 2 | H. Muh. Abdul Hadi, S.E   | |
| | Suara: [        500             ] | |
| +-----------------------------------+ |
| +-----------------------------------+ |
| | No. 3 | Sahyan                    | |
| | Suara: [       1100             ] | |
| +-----------------------------------+ |
| Total Suara Terinput: 2.600           |
+---------------------------------------+
| BUKTI FOTO FORM C1 (Wajib u/ Submit)  |
| +-----------------------------------+ |
| |  [Preview Foto C1 Terkompresi]    | |
| |  c1_lingsar_tps3.jpg (640 KB)     | |
| +-----------------------------------+ |
| [ Ambil Foto / Pilih Gambar C1 ]      |
+---------------------------------------+
| STICKY FOOTER (Thumb Zone):           |
| [ Simpan Draft ]  [Submit Final & Kunci]|
+---------------------------------------+
```
*Modal Konfirmasi saat menekan **Submit Final & Kunci**:*
> *"Pastikan angka suara dan foto Form C1 untuk Desa Lingsar - TPS 3 sudah benar. Setelah disubmit, data akan dikunci dan tidak dapat diubah kembali oleh Operator."*  
> `[ Periksa Lagi ]`  `[ Ya, Submit Final ]`

### 4.5 Layar 5: Antrean Verifikasi Live & Koreksi C1 Admin (`/admin`) — Desktop / Tablet
- **Target Pengguna:** Admin Sistem
- **Tujuan Layar:** Memastikan Admin langsung mengetahui TPS baru yang masuk melalui *badge counter live*, *toast notification* + suara opsional, dapat membagi beban antrean verifikasi per **Kecamatan** agar beberapa Admin tidak bertabrakan, dan mempercepat pemeriksaan dengan tombol **Setujui & Lanjut TPS Berikutnya** (FIFO).

```text
+-------------------------------------------------------------------------------+
| ADMIN PILKADES | [Verifikasi C1 (14)] [Monitoring 77 Desa] [Master] [Setting] |
|                | ● Live (Realtime)   [🔊 Suara: Aktif]                        |
+-------------------------------------------------------------------------------+
| TOAST LIVE: [!] Masuk Baru: Desa Lingsar - TPS 3 (Firman) -> [Buka Sekarang]  |
+-------------------------------------------------------------------------------+
| [Filter Kecamatan: Semua v] Antrean FIFO (1/14): [Desa Lingsar - TPS 1]       |
+--------------------------------------+----------------------------------------+
| FOTO BUKTI FORM C1                   | DATA INPUT: DESA LINGSAR - TPS 1       |
| +----------------------------------+ | Operator: Firman                       |
| |                                  | | Submit  : 10 Des 2026, 14:15 WITA      |
| |   [Gambar Form C1 Resolusi Penuh]| | -------------------------------------- |
| |                                  | | #1 H. Basarudin      : [ 1000 ] suara  |
| +----------------------------------+ | #2 H. Muh. Abdul Hadi: [  500 ] suara  |
| [ Zoom + ] [ Zoom - ] [ Putar 90° ]  | #3 Sahyan            : [ 1100 ] suara  |
| [ Ganti / Upload Foto C1 Benar ]     | -------------------------------------- |
|                                      | Catatan Admin (opsional):              |
|                                      | [ Angka cocok dengan C1              ] |
|                                      |                                        |
|                                      | [ Simpan Koreksi & Lanjut TPS Berikut ]|
|                                      | [ ✓ Setujui & Lanjut TPS Berikutnya  ] |
+--------------------------------------+----------------------------------------+
```

### 4.5B Layar 5B: Papan Monitoring Matriks 77 Desa (`/admin?tab=monitoring`)
- **Target Pengguna:** Admin Sistem
- **Tujuan Layar:** Memberi gambaran utuh 77 desa agar Admin langsung melihat desa/TPS yang perlu diverifikasi maupun yang belum melapor sama sekali.

```text
+-------------------------------------------------------------------------------+
| [Semua (77)] [🔵 Perlu Verif (12)] [🟡 Draft (18)] [⚪ Belum Masuk (15)] [🟢 100% (32)]|
| [Cari Desa / Kecamatan...]                         [Filter Kecamatan: Semua v]|
+-------------------------------------------------------------------------------+
| DESA / KECAMATAN     | PROGRES | KOTAK STATUS TPS (Klik kotak biru untuk cek) |
|----------------------+---------+----------------------------------------------|
| Lingsar (Lingsar)    | 1/5     | [🟢1] [🔵2] [🟡3] [⚪4] [⚪5]                 |
| Peteluan Indah       | 0/6     | [🔵1] [🔵2] [🟡3] [⚪4] [⚪5] [⚪6]           |
| Bug Bug (Lingsar)    | 0/4     | [⚪1] [⚪2] [⚪3] [⚪4]  *(Belum ada input)*   |
| Batu Kumbung         | 5/5     | [🟢1] [🟢2] [🟢3] [🟢4] [🟢5]  *(Selesai)*     |
+-------------------------------------------------------------------------------+
```

### 4.6 Layar 6: Pengaturan Sistem Admin (`/admin/settings`)
- **Target Pengguna:** Admin Sistem
- **Elemen Utama:**
  - Input Tanggal Pelaksanaan (`YYYY-MM-DD`, acuan zona waktu WITA).
  - Pilihan Radio Mode Akses Operator (`PIN Operator`, `Username & Password`, `Link Khusus Ber-Token`, atau `Izinkan Ketiganya`).
  - Panel Status Pelaksanaan & tombol berkonfirmasi ganda: **[ 🔒 Selesaikan & Kunci Seluruh Penginputan Sekarang ]**.

---

## 5. DESIGN SYSTEM & TOKENS

### 5.1 Palet Warna & Kontras Rasio (WCAG 2.1 AA Compliant)
- **Primary Brand:** `#0F766E` (Teal 700 — tombol aksi utama, fokus navigasi, header utama; rasio kontras terhadap putih $> 5.4:1$).
- **Neutral Dark (Teks Utama):** `#0F172A` (Slate 900) dan `#475569` (Slate 600 untuk teks sekunder).
- **Neutral Light (Background):** `#F8FAFC` (Slate 50 latar aplikasi) dan `#FFFFFF` (Permukaan card/form).
- **Semantic Status Colors (Indikator Konsisten):**
  - **Valid / Terverifikasi / Terbuka:** `#15803D` (Green 700) pada latar `#DCFCE7`
  - **Menunggu Verifikasi:** `#1D4ED8` (Blue 700) pada latar `#DBEAFE`
  - **Draft / Data Sementara:** `#B45309` (Amber 700) pada latar `#FEF3C7`
  - **Terkunci / Error / Tutup:** `#B91C1C` (Red 700) pada latar `#FEE2E2`

### 5.2 Tipografi, Angka & Spacing
- **Font Utama:** `Inter` (sans-serif) dengan utilitas `tabular-nums` pada seluruh kolom angka suara dan persentase agar digit rata secara vertikal.
- **Skala Teks:** Page Title (`20px–24px` Bold), Section Header (`16px` SemiBold), Body/Input (`16px` pada input mobile untuk mencegah auto-zoom Safari iOS), Badge/Caption (`12px` Medium).
- **Spacing & Touch Target:** Grid kelipatan `4px`/`8px`; seluruh tombol, pilihan TPS, dan tab minimal setinggi `44px` (`min-h-[44px]`).

---

## 6. PENANGANAN STATE & FEEDBACK INTERAKTIF

1. **Loading State:** Skeleton placeholder untuk daftar desa dan grafik rekap; spinner + pesan *"Mengompresi & mengunggah foto C1..."* pada tombol unggah.
2. **Empty State:** Pesan informatif apabila belum ada data TPS masuk pada suatu desa (*"Belum ada data suara masuk untuk desa ini."*).
3. **Error & Retry Feedback:** Validasi inline di bawah kolom angka suara; apabila unggah C1 gagal karena sinyal seluler terputus, tampilkan pesan error ramah beserta tombol **Coba Unggah Ulang** tanpa menghapus angka suara yang sudah diketik di form.

---

## 7. LEMBAR INSPEKSI KEPATUHAN USABILITY (ISO 9241-210 KLAUSA 6.4)

| Kriteria Inspeksi | Standar Acuan | Status Kepatuhan | Catatan Verifikasi |
|---|---|:---:|---|
| Desain meminimalkan beban memori pengguna | ISO 9241-110 Klausa 5.2 | [x] Dirancang | Dropdown desa & grid TPS `1..tps_count` otomatis, tanpa ketik manual nomor TPS |
| Konfirmasi aksi permanen / penguncian | ISO 9241-110 Klausa 5.7 | [x] Dirancang | Dialog konfirmasi wajib sebelum Submit Final Operator dan Tutup Pelaksanaan Admin |
| Keterbacaan & kontras warna luar ruangan | WCAG 2.1 AA / ISO 9241-171 | [x] Dirancang | Rasio kontras $\ge 4.5:1$ dan label teks eksplisit mendampingi warna badge |
| Desain adaptif mobile-first (360px+) | ISO 9241-210 Klausa 6.2 | [x] Dirancang | Layout 1 kolom untuk HP Operator, sticky thumb-zone buttons, input `16px` numeric |
