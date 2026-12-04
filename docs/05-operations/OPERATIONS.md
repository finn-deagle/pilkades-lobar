# Software Operations & Maintenance Plan (IEEE Std 1219-1998 Standard)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0  
**Status:** RELEASED (`v1.0.0`)  
**Standar Rekayasa:** IEEE Std 1219-1998 (Software Maintenance) & ISO/IEC 12207  
**Tautan QA Report:** [QA_REPORT.md](../04-quality/QA_REPORT.md)  
**Terakhir Diperbarui:** 2026-12-04

---

## 1. PENDAHULUAN & RUANG LINGKUP PEMELIHARAAN

### 1.1 Tujuan Dokumen
Dokumen ini menetapkan prosedur operasional harian (terutama selama masa pelaksanaan Pilkades), penanganan insiden keamanan/data, alur pengendalian modifikasi (*Modification Request*), analisis dampak, serta rencana cadangan dan pemulihan sistem pasca-rilis `v1.0.0`.

### 1.2 Batasan Tanggung Jawab Pemeliharaan
- **Sistem yang Dicakup:** Aplikasi web Next.js (`src/app/**`, `src/modules/**`, `src/components/**`, `src/shared/**`), skema database PostgreSQL + RLS Supabase (`supabase/migrations/*`), Private Storage Bucket `c1-evidences`, serta utilitas CLI operasional di `scripts/`.
- **Kriteria Pemeliharaan vs Pengembangan Baru:** Perbaikan bug, penyesuaian jadwal/kredensial, rotasi keamanan, dan optimasi query dikategorikan sebagai pemeliharaan; penambahan fitur V2 (seperti *offline-first* IndexedDB atau ekspor PDF TTE) dikelola sebagai siklus proyek baru.

---

## 2. KLASIFIKASI & SKEMA PRIORITAS PERUBAHAN (MODIFICATION REQUEST - MR)

Setiap laporan insiden atau permintaan modifikasi diklasifikasikan mengacu pada 4 tipe pemeliharaan IEEE Std 1219:

| Peringkat Prioritas | Tipe Pemeliharaan | Kriteria Insiden / Permintaan di Pilkades Lobar | Target SLA Respon | Target Penyelesaian |
|---|---|---|:---:|:---:|
| **P1 - Emergency** | *Emergency Maintenance* | Sistem tidak dapat diakses saat hari-H, kebocoran URL/data privat, error massal submit/upload Form C1 | $< 15\text{ Menit}$ | $< 2\text{ Jam}$ (*Hotfix*) |
| **P2 - High** | *Corrective Maintenance* | Bug koreksi Admin, kegagalan sinkronisasi Realtime, atau operator terblokir tanpa *workaround* | $< 1\text{ Jam}$ | $< 1\text{ Hari}$ kerja |
| **P3 - Medium** | *Adaptive / Perfective* | Penyesuaian UI laporan, penambahan filter baru, pembaruan versi paket minor Next.js/Supabase | $< 8\text{ Jam}$ | Rilis PATCH berikutnya |
| **P4 - Low** | *Preventive Maintenance* | Pembersihan kode (*refactoring*), pembaruan dokumentasi, audit dependensi berkala | $< 24\text{ Jam}$ | Backlog Terjadwal |

---

## 3. RUNBOOK OPERASIONAL HARI PELAKSANAAN (HARI-H)

1. **Pembagian Tugas Multi-Admin per Kecamatan:**
   - Setiap Admin koordinator membuka `/admin` dan memilih kecamatan tugasnya pada dropdown **Filter Wilayah Kecamatan**.
   - Pilihan filter tersimpan di `localStorage` masing-masing browser Admin sehingga *Auto-Next* dan notifikasi suara tidak saling bertabrakan antar kecamatan.
2. **Penanganan Operator Salah Input Setelah Submit Final:**
   - Operator **tidak perlu dan tidak bisa** membuka kunci sendiri. Admin membuka TPS bersangkutan di `/admin`, mencocokkan dengan foto Form C1 di panel `C1Viewer`, mengedit angka suara, mengisi **Catatan Admin**, dan klik **Simpan Koreksi, Verifikasi & Lanjut** (`audit_logs` mencatat angka sebelum & sesudah).
3. **Penanganan Akun Operator Terkunci (5x Salah Password/PIN):**
   - Akun terkunci otomatis 15 menit. Admin dapat membuka kunci seketika dari `/admin/operators` dengan menekan tombol **Buka Kunci** atau melakukan **Rotasi Kredensial**.
4. **Penanganan Kebocoran Kredensial / Magic Link Operator:**
   - Admin segera membuka `/admin/operators`, menekan **Rotasi / Link Baru** (atau **Nonaktifkan**). Aksi ini langsung mengganti token/sandi dan menaikkan `token_version`, sehingga sesi lama di perangkat yang bocor gugur seketika.
5. **Penutupan Resmi Masa Input:**
   - Setelah seluruh TPS masuk atau batas waktu selesai, Admin membuka `/admin/settings` dan menekan **Selesaikan & Kunci Seluruh Penginputan Sekarang** untuk menutup akses penulisan Operator di seluruh kabupaten.

---

## 4. PROSEDUR ANALISIS DAMPAK & PENGUJIAN REGRESI (IMPACT ANALYSIS)

Sebelum melakukan perubahan kode pada versi produksi (`v1.0.0`):
1. **Identifikasi Dampak:** Catat file modul (`src/modules/*`), skema Zod (`*.dto.ts`), Route Handler (`src/app/api/v1/**`), dan migrasi SQL yang terdampak.
2. **Evaluasi Efek Samping:** Pastikan perubahan pada utilitas bersama (`src/shared/*`) atau guard autentikasi (`src/lib/auth/guards.ts`) tidak mengubah kontrak respons endpoint publik atau melonggarkan RLS.
3. **Kewajiban Uji Regresi:** Setiap perbaikan wajib lulus seluruh pemeriksaan berikut sebelum di-deploy ulang:
   ```powershell
   pnpm typecheck
   pnpm lint
   pnpm test:qa
   pnpm build
   pnpm audit --prod
   ```

---

## 5. PROSEDUR CADANGAN & PEMULIHAN SISTEM (BACKUP & DISASTER RECOVERY)

### 5.1 Kebijakan Pencadangan Data (*Backup Policy*)
- **Database PostgreSQL (Supabase):** Pencadangan otomatis harian oleh Supabase + **manual database dump** sebelum pembukaan hari-H (H-1) dan segera setelah rekapitulasi ditutup (H+0 penutupan).
- **Arsip Foto Bukti Form C1 (`c1-evidences`):** Setelah masa pemilihan berakhir dan seluruh desa berstatus `VALID`, arsipkan seluruh folder `${village_id}/tps-${tps_number}/*` dari bucket privat `c1-evidences` ke penyimpanan arsip daerah terenkripsi bersama log `audit_logs`.
- **Konfigurasi Rahasia:** `OPERATOR_SESSION_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, dan `DATABASE_URL` disimpan di Vercel Environment Variables serta password manager resmi instansi (tidak pernah disimpan di Git).

### 5.2 Prosedur Pemulihan (*Recovery Procedure*)
1. Buka `/admin/settings` dan aktifkan **Tutup Pelaksanaan Manual** agar tidak ada penulisan baru selama proses pemulihan berlangsung.
2. Pulihkan snapshot basis data Supabase dari titik waktu terakhir yang valid sebelum insiden.
3. Verifikasi keutuhan data melalui `pnpm test:qa` dan periksa halaman `/` serta `/admin` memastikan seluruh 77 desa terbaca normal.
4. Nonaktifkan penutupan manual bila hari pemilihan masih aktif dan informasikan tim Operator TPS.

---

## 6. PANDUAN PEMBARUAN VERSI (SEMVER 2.0.0)

Setiap pembaruan pasca-rilis wajib mematuhi `KB/standards/knowledge-base-changelog-semver.md`:
- `MAJOR` (`v2.0.0`): Perubahan besar / fitur baru non-kompatibel.
- `MINOR` (`v1.1.0`): Penambahan fitur baru kompatibel ke belakang.
- `PATCH` (`v1.0.1`): Perbaikan bug, penambalan keamanan (*hotfix*), atau penyesuaian operasional kecil.
- Selalu perbarui `package.json`, `CHANGELOG.md`, dan `PROJECT_STATE.md` pada setiap rilis baru.
