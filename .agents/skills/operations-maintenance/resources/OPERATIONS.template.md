# Software Operations & Maintenance Plan (IEEE Std 1219-1998 Standard)

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** IEEE Std 1219-1998 (Software Maintenance) & ISO/IEC 12207  
**Tautan QA Report:** [QA_REPORT.md](../04-quality/QA_REPORT.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. PENDAHULUAN & RUANG LINGKUP PEMELIHARAAN

### 1.1 Tujuan Dokumen
[Dokumen ini menetapkan panduan operasional harian, prosedur pemeliharaan sistem, penanganan insiden, serta alur pengendalian modifikasi perangkat lunak pasca-rilis.]

### 1.2 Batasan Tanggung Jawab Pemeliharaan
- **Sistem yang Dicakup:** [Daftar modul aplikasi, basis data, dan antarmuka yang dipelihara].
- **Kriteria Pemeliharaan vs Pengembangan Baru:** Perubahan perbaikan bug dan penyesuaian fitur eksisting dikategorikan sebagai pemeliharaan; penambahan modul sistem berskala besar dialokasikan sebagai proyek baru.

---

## 2. KLASIFIKASI & SKEMA PRIORITAS PERUBAHAN (MODIFICATION REQUEST - MR)

Setiap permintaan perubahan atau laporan insiden dikelompokkan ke dalam 4 tipe pemeliharaan IEEE 1219:

| Peringkat Prioritas | Tipe Pemeliharaan | Kriteria Insiden / Permintaan | Target SLA Respon | Target Penyelesaian |
|---|---|---|:---:|:---:|
| **P1 - Emergency** | Emergency Maintenance | Sistem *down / crash*, kebocoran data, celah keamanan kritis | $< 30\text{ Menit}$ | $< 24\text{ Jam}$ (Hotfix) |
| **P2 - High** | Corrective Maintenance | Fitur utama terganggu, tidak ada alur alternatif (*workaround*) | $< 2\text{ Jam}$ | $< 3\text{ Hari}$ kerja |
| **P3 - Medium** | Adaptive / Perfective | Peningkatan fitur, penyesuaian library, masalah minor dengan workaround | $< 8\text{ Jam}$ | Rilis Sprint berikutnya |
| **P4 - Low** | Preventive Maintenance | Refactoring kode, perbaikan dokumentasi, optimasi internal | $< 24\text{ Jam}$ | Backlog Terjadwal |

---

## 3. PROSEDUR ANALISIS DAMPAK (IMPACT ANALYSIS PROTOCOL)

Sebelum melakukan perubahan kode pada sistem yang sudah beroperasi di produksi, Agent / Developer wajib melakukan analisis dampak:

1. **Identifikasi Komponen Terdampak:**  
   Menentukan file, fungsi, tabel basis data, dan endpoint API yang berhubungan langsung dengan komponen yang akan diubah.
2. **Evaluasi Efek Samping (*Side-Effects*):**  
   Memeriksa apakah perubahan variabel atau skema data memengaruhi modul lain di luar target perbaikan.
3. **Kewajiban Pengujian Regresi (*Regression Testing*):**  
   Setiap perubahan wajib menjalankan unit test dan integration test yang telah dibuat di Stage 6 untuk memastikan fungsi lama tetap beroperasi $100\%$ normal.

---

## 4. PROSEDUR CADANGAN & PEMULIHAN SISTEM (BACKUP & DISASTER RECOVERY)

### 4.1 Kebijakan Pencadangan Data (Backup Policy)
- **Database Backup:** Pencadangan otomatis harian (*daily automated dump*) dengan retensi penyimpanan selama [X] hari.
- **Environment & Configuration:** File konfigurasi `.env` dan rahasia produksi dicadangkan terpisah secara terenkripsi.

### 4.2 Prosedur Pemulihan (Recovery Procedure)
Langkah-langkah darurat jika terjadi kerusakan data di lingkungan operasional:
1. Hentikan sementara trafik masuk (tampilkan halaman *Maintenance Mode*).
2. Pulihkan data cadangan (*database restore*) dari snapshot terakhir yang valid.
3. Jalankan pengujian *smoke test* pada endpoint kesehatan sistem (`/api/health`).
4. Buka kembali akses pengguna setelah integritas data terverifikasi.

---

## 5. PANDUAN PEMBARUAN VERSI (RELEASE & VERSIONING)

Setiap rilis pemeliharaan wajib memperbarui:
- `CHANGELOG.md` : Mencantumkan nomor versi baru berformat Semantic Versioning (`vMAJOR.MINOR.PATCH`), tanggal rilis, dan ringkasan perbaikan/fitur.
- `PROJECT_STATE.md` : Memperbarui status versi aktif sistem.

