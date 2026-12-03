# Aturan Operasional, Dokumentasi Pengguna & Pemeliharaan: IEEE Std 1063 & IEEE Std 1219

**Referensi Utama:**  
- `KB/standards/knowledge-base-ieee-1063-user-documentation.md` (Software User Documentation)
- `KB/standards/template-ieee-1063-user-documentation.md`  
- `KB/standards/knowledge-base-ieee-1219-software-maintenance.md` (Software Maintenance)
- `KB/standards/template-ieee-1219-software-maintenance.md`  
**Status:** Wajib (Mandatory)  
**Tahap Terkait:** Stage 7 (Finalization, Handover & Release) dan Fase Operasional Pasca-Rilis

---

## 1. ATURAN DOKUMENTASI PENGGUNA (IEEE STD 1063-2001)

Saat menyusun `docs/05-operations/USER_MANUAL.md`, Agent wajib mematuhi ketentuan berikut:

1. **Pemisahan Mode Penggunaan (Usage Modes):**
   - **Instructional Mode (Mode Instruksional):** Prosedur berorientasi tugas (*task-oriented*) dengan format: Informasi Awal (*Preliminary*), Langkah Instruksional (*Imperative Steps*), Hasil yang Diharapkan (*Expected Result*), dan Informasi Penyelesaian (*Completion Verification*).
   - **Reference Mode (Mode Referensi):** Katalog elemen UI/ikon, daftar shortcut keyboard, dan katalog pesan kesalahan (*error message*, penyebab utama, dan tindakan solusi pemulihan).

2. **Penempatan Informasi Kritis (*Critical Information*):**
   - Peringatan bahaya (*Warning*), waspada kerusakan data (*Caution*), dan catatan (*Note*) **wajib** ditempatkan **sebelum** langkah kerja yang bersangkutan.
   - Format wajib memuat: Flag Word, Graphic Symbol, Deskripsi Bahaya, Cara Menghindari, Konsekuensi, dan Solusi Pemulihan.

3. **Batasan Kedalaman Struktur & Gaya Teks:**
   - Maksimal 3 tingkat subdivisi hirarki bab.
   - Gunakan kalimat perintah (*imperative mood*, contoh: "Klik tombol **Simpan**", bukan kalimat pasif).
   - Teks berlanjut dalam huruf kapital seluruhnya (*ALL CAPS*) tidak boleh melebihi 25 kata.

---

## 2. ATURAN PENGELOLAAN PERUBAHAN & PEMELIHARAAN (IEEE STD 1219-1998)

Setiap perubahan kode, penambahan fitur baru, atau perbaikan bug setelah rilis awal (V1.0) wajib mematuhi 4 pilar IEEE Std 1219:

1. **Klasifikasi Tipe Pemeliharaan:**
   - **Corrective:** Perbaikan bug atau kesalahan logika yang ditemukan di operasional.
   - **Adaptive:** Penyesuaian terhadap perubahan lingkungan eksternal (upgrade runtime/framework, migrasi database).
   - **Perfective:** Penambahan fitur baru atau peningkatan performa/kemudahan pemeliharaan (*refactoring*).
   - **Emergency:** Penanganan cepat kegagalan sistem kritis (*system down / data corruption*).

2. **Analisis Dampak Wajib (*Mandatory Impact Analysis*):**
   - Sebelum memodifikasi kode eksisting, Agent wajib mengidentifikasi modul, file, tabel database, dan antarmuka yang terkena dampak (*preliminary modification list*) untuk mencegah efek samping (*side effects*).

3. **Kewajiban Pengujian Regresi (*Regression Testing*):**
   - Setiap modifikasi kode wajib diiringi eksekusi pengujian regresi (*automated unit & integration tests*) untuk membuktikan bahwa fungsi lama yang sudah berjalan tidak mengalami kerusakan (*regression*).

4. **Pembaruan Dokumen & Sinkronisasi Versi:**
   - Setiap rilis pemeliharaan wajib dicatat nomor versinya pada `CHANGELOG.md` menggunakan *Semantic Versioning* (`MAJOR.MINOR.PATCH`).
   - Sinkronisasi status akhir pada `PROJECT_STATE.md`.
