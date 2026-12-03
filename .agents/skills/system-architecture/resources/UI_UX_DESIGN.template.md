# UI/UX Design Specification (ISO 9241-210 & ISO 9241-110 Standard)

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** ISO 9241-210:2010 (Human-Centred Design) & ISO 9241-110:2020 (Dialogue Principles)  
**Dokumen Konteks (Stage 1):** [CONTEXT_OF_USE.md](../01-planning/CONTEXT_OF_USE.md)  
**Dokumen Arsitektur Teknis:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. PENDAHULUAN & PENERAPAN PRINSIP DIALOG (ISO 9241-110)

Desain antarmuka sistem wajib memenuhi 7 prinsip dialog ergonomis sistem interaktif:
1. **Kesesuaian untuk Tugas (Suitability for task):** Antarmuka hanya menampilkan informasi yang diperlukan untuk menyelesaikan tugas tanpa gangguan.
2. **Kejelasan Mandiri (Self-descriptiveness):** Setiap elemen, tombol, dan status sistem langsung dipahami pengguna tanpa perlu membaca manual panjang.
3. **Kesesuaian dengan Ekspektasi (Conformity with user expectations):** Mengikuti konvensi web/app yang lazim (posisi logo, navigasi, tombol simpan/batal).
4. **Kemudahan Dipelajari (Suitability for learning):** Alur kerja konsisten antarmodul sehingga pengguna baru cepat mahir.
5. **Dapat Dikendalikan (Controllability):** Pengguna dapat membatalkan aksi (*Undo/Cancel*), kembali ke langkah sebelumnya, dan mengatur kecepatan input.
6. **Toleransi Kesalahan (Error tolerance):** Sistem mencegah kesalahan input melalui validasi dini dan menyediakan dialog konfirmasi untuk aksi destruktif.
7. **Kesesuaian Personalisasi (Suitability for individualization):** Mendukung preferensi pengguna (misal: mode terang/gelap, preferensi bahasa/format angka).

---

## 2. ARSITEKTUR INFORMASI & SITEMAP (INFORMATION ARCHITECTURE)

```mermaid
flowchart TD
    Root["Aplikasi Utama"]
    Root --> Auth["Autentikasi\n- Login\n- Lupa Password"]
    Root --> Dashboard["Dasbor Utama\n- Ringkasan Metrik / Status"]
    Root --> Module1["[Modul Bisnis 1]\n- Daftar Data (Tabel/Grid)\n- Form Tambah/Ubah\n- Detail Data"]
    Root --> Module2["[Modul Bisnis 2]\n- Daftar Transaksi\n- Pemrosesan Alur"]
    Root --> Settings["Pengaturan & Profil\n- Manajemen Akun\n- Konfigurasi Sistem"]
```

---

## 3. ALUR NAVIGASI LAYAR (SCREEN NAVIGATION FLOW)

```mermaid
flowchart LR
    ScreenList["[Layar 1: Daftar Data]"] -->|Klik Tambah| ScreenForm["[Layar 2: Form Input]"]
    ScreenForm -->|Klik Simpan & Valid| ScreenList
    ScreenForm -->|Klik Batal| ScreenList
    ScreenList -->|Klik Baris Data| ScreenDetail["[Layar 3: Detail Data]"]
    ScreenDetail -->|Klik Kembali| ScreenList
```

---

## 4. TATA LETAK & WIREFRAMES PER LAYAR (ASCII / MARKDOWN WIREFRAMES)

### 4.1 Layar Utama: [Nama Layar 1, misal: Dasbor / Daftar Data]
- **Target Pengguna:** [Peran Pengguna yang Mengakses]
- **Tujuan Layar:** [Tugas yang diselesaikan pada layar ini]
- **Wireframe Struktur Antarmuka:**

```text
+-------------------------------------------------------------------------------+
| [LOGO SISTEM]   Menu 1    Menu 2    Menu 3           [Notifikasi] [Profil User]|
+-------------------------------------------------------------------------------+
| Breadcrumb: Beranda > [Nama Modul]                                           |
|                                                                               |
| JUDUL HALAMAN                                           [ + Tombol Aksi Baru ] |
| Deskripsi singkat halaman atau instruksi bagi pengguna.                       |
|                                                                               |
| +---------------------------------------------------------------------------+ |
| | [Pencarian: Cari data...] [Filter Status: Semua v] [Urutkan v] [Export v] | |
| +---------------------------------------------------------------------------+ |
|                                                                               |
| +---------------------------------------------------------------------------+ |
| | [ ] | ID/KODE   | NAMA ENTITAS       | STATUS   | TANGGAL     | AKSI      | |
| |-----+-----------+--------------------+----------+-------------+-----------| |
| | [ ] | #001      | Contoh Data A      | [Aktif]  | 2026-11-05  | [Edit][Del| |
| | [ ] | #002      | Contoh Data B      | [Draft]  | 2026-11-04  | [Edit][Del| |
| +---------------------------------------------------------------------------+ |
| Menampilkan 1-10 dari 50 data                           [< 1  (2)  3  4  5 >] |
+-------------------------------------------------------------------------------+
| Footer: © 2026 [Nama Perusahaan] | Status: Sistem Normal | Versi 1.0.0         |
+-------------------------------------------------------------------------------+
```

### 4.2 Layar Form Input: [Nama Layar Form]
- **Wireframe Struktur Form:**

```text
+-------------------------------------------------------------------------------+
| FORM: [Judul Form Entri Data]                                         [ x ]   |
+-------------------------------------------------------------------------------+
| Nama Lengkap (*)       : [ Masukkan nama lengkap...                         ] |
| Kategori (*)           : [ Pilih Kategori                           v ]       |
| Deskripsi Detail       : [ Catatan detail...                                ] |
|                          [                                                  ] |
| Berkas Lampiran        : [ Pilih File... ] (Format: PDF/PNG, maks 5MB)        |
+-------------------------------------------------------------------------------+
| (*) Wajib diisi                                [ Batal ]  [ Simpan Data (✓) ] |
+-------------------------------------------------------------------------------+
```

---

## 5. DESIGN SYSTEM & TOKENS

### 5.1 Palet Warna & Kontras Rasio (WCAG 2.1 AA Compliant)
- **Primary Brand:** `#[HexColor]` (Tombol utama, header aktif, elemen fokus).
- **Secondary / Neutral Dark:** `#[HexColor]` (Teks utama, kontras tinggi terhadap latar belakang $\ge 4.5:1$).
- **Neutral Light / Background:** `#[HexColor]` (Latar belakang aplikasi, card background).
- **Semantic Colors:**
  - Success : `#[HexColor]` (Pesan berhasil, status aktif).
  - Warning : `#[HexColor]` (Peringatan proses, status tertunda).
  - Danger  : `#[HexColor]` (Penghapusan, pesan error validasi).

### 5.2 Tipografi & Spacing
- **Font Utama:** Inter / Roboto / System Font modern (sans-serif) dengan keterbacaan tinggi.
- **Skala Ukuran Teks:** Heading 1 (24px/32px bold), Body text (14px/16px regular), Caption/Label (12px regular).
- **Grid & Spacing:** Sistem kelipatan 4px/8px (padding: 8px, 16px, 24px; border-radius: 6px/8px).

---

## 6. PENANGANAN STATE & FEEDBACK INTERAKTIF

1. **Loading State:** Menggunakan skeleton placeholder pada komponen card/tabel saat proses asinkron berlangsung $> 300\text{ ms}$.
2. **Empty State:** Jika belum ada data, tampilkan ilustrasi/ikon netral, teks penjelasan yang ramah, dan tombol aksi langsung: *"Belum ada data. Klik tombol 'Tambah Baru' untuk memulai."*
3. **Error Feedback:** Pesan kesalahan ditampilkan langsung di bawah input terkait (*inline validation error*) dengan teks solutif, bukan sekadar kode error.

---

## 7. LEMBAR INSPEKSI KEPATUHAN USABILITY (ISO 9241-210 KLAUSA 6.4)

| Kriteria Inspeksi | Standar Acuan | Status Kepatuhan | Catatan Verifikasi |
|---|---|:---:|---|
| Desain meminimalkan beban memori pengguna | ISO 9241-110 Klausa 5.2 | [ ] Lolos | Pilihan disajikan jelas, tidak menuntut hafalan |
| Konfirmasi aksi destruktif (delete/reset) | ISO 9241-110 Klausa 5.7 | [ ] Lolos | Dialog konfirmasi modal sebelum aksi permanen |
| Keterbacaan dan kontras warna | WCAG 2.1 AA / ISO 9241-171 | [ ] Lolos | Kontras teks terhadap background $\ge 4.5:1$ |
| Desain adaptif pada resolusi layar target | ISO 9241-210 Klausa 6.2 | [ ] Lolos | Grid adaptif desktop dan mobile |

