---
name: git-commit
description: Prosedur operasional untuk menganalisis perubahan kode (git status & git diff), memeriksa integritas keamanan/atomisitas commit, dan menghasilkan draf pesan commit berstandar Conventional Commits v1.0.0 siap salin ke GitHub Desktop. Gunakan skill ini setiap kali diminta membuat pesan commit, mengevaluasi perubahan sebelum commit, atau saat menyusun draf commit di akhir task.
---

# SOP Pembuatan & Verifikasi Git Commit (Conventional Commits Standard)

Skill ini memandu Agent dalam menginspeksi perubahan repositori secara objektif, mendeteksi potensi kebocoran file rahasia, memastikan prinsip atomisitas commit, dan menghasilkan draf pesan commit berstandar **Conventional Commits v1.0.0** serta **The 7 Golden Rules** yang siap disalin oleh User ke antarmuka **GitHub Desktop**.

---

## 1. ALUR KERJA OPERASIONAL (WORKFLOW)

Setiap kali diminta membuat pesan commit, mengevaluasi perubahan kode, atau menutup sebuah task implementasi:

```mermaid
flowchart TD
    W1["1. Inspeksi Status & Diff<br/>(git status & git diff)"] --> W2["2. Security & Atomicity Check<br/>(Cek .env, secrets, mixed scope)"]
    W2 --> W3["3. Klasifikasi Tipe & Scope<br/>(feat, fix, docs, refactor, dll.)"]
    W3 --> W4["4. Formulasi Pesan Commit<br/>(Summary <= 72 char, Body bullet points)"]
    W4 --> W5["5. Sajikan Format GitHub Desktop<br/>(Kotak Summary & Description)"]
```

### Langkah 1: Inspeksi Perubahan Nyata (Inspection)
Agent wajib memeriksa status dan diff repositori secara faktual:
1. Jalankan `git status` untuk melihat daftar file yang berstatus *modified*, *untracked*, atau *deleted*.
2. Jalankan `git diff` (atau `git diff --staged`) untuk melihat baris kode nyata yang berubah (*what actually changed*).

### Langkah 2: Audit Keamanan & Pemeriksaan Atomisitas (Safety & Atomicity Guard)
Sebelum merumuskan pesan commit, Agent wajib memeriksa 2 benteng pengaman:
1. **Pemeriksaan File Sensitif / Rahasia (Security Guard):**
   - Pastikan **TIDAK ADA** file `.env`, kredensial, API key rahasia, private key, atau direktori build sementara (`node_modules/`, `.next/`, `dist/`) yang ikut terdeteksi.
   - Jika ditemukan file sensitif yang belum terabaikan, **PERINGATKAN USER** untuk memasukkannya ke `.gitignore` terlebih dahulu sebelum melakukan commit.
2. **Pemeriksaan Atomisitas (Single Responsibility):**
   - Apakah perubahan yang terjadi hanya menyelesaikan 1 tujuan logis?
   - Jika terdeteksi perubahan dari 2 domain yang tidak berhubungan (misal: perbaikan bug login bercampur dengan perubahan CSS halaman tiket), sarankan User untuk melakukan *Partial Staging* di GitHub Desktop (mencentang file secara terpisah).

### Langkah 3: Penentuan Tipe (`type`) dan Lingkup (`scope`)
Pilih tipe yang paling mencerminkan perubahan utama berdasarkan tabel berikut:

| Tipe (`type`) | Kondisi Penggunaan | Contoh Subjek |
|---|---|---|
| **`feat`** | Penambahan fungsionalitas / fitur baru | `feat(tickets): buat form pembuatan tiket baru` |
| **`fix`** | Perbaikan bug atau penanganan error | `fix(auth): tangani redirect saat session kedaluwarsa` |
| **`docs`** | Pembaruan dokumen (SRS, README, manual, skema) | `docs(stage-1): rampungkan spesifikasi kebutuhan ieee 830` |
| **`style`** | Format kode, titik koma, whitespace, tanpa ubah logika | `style(ui): rapikan padding dan margin kartu tiket` |
| **`refactor`**| Restrukturisasi kode tanpa tambah fitur / fix bug | `refactor(db): pisahkan query client ke folder repository` |
| **`perf`** | Peningkatan performa kode atau query database | `perf(query): tambahkan indeks b-tree pada foreign key user_id` |
| **`test`** | Penambahan atau perbaikan unit test / integration test | `test(tickets): tambahkan unit test validasi input zod` |
| **`build`** | Perubahan sistem build, package manager, tsconfig | `build(npm): konfigurasi pnpm workspace dan build script` |
| **`ci`** | Konfigurasi CI/CD, GitHub Actions, Vercel pipeline | `ci(vercel): konfigurasi preview deployment protection` |
| **`chore`** | Tugas rutin, update dependensi, setup, gitignore | `chore(setup): inisialisasi baseline project dan linter` |
| **`sec`** | Penambalan celah keamanan, aturan RLS, sanitasi data | `sec(rls): terapkan isolasi tenant pada tabel tickets` |

### Langkah 4: Perumusan Pesan Commit (The 7 Golden Rules)
Pastikan draf memenuhi standar baku:
1. **Subject Line (Summary):**
   - Maksimal 50–72 karakter.
   - Format: `<type>(<scope>): <pesan imperatif>`
   - Gunakan huruf kecil semua (lowercase) dan **JANGAN** diakhiri tanda titik.
   - Gunakan kalimat perintah imperatif (contoh: `tambahkan`, `perbaiki`, `konfigurasi`, `rapikan`, bukan `sudah menambahkan` atau `menambah`).
2. **Body (Description):**
   - Dipisahkan dengan 1 baris kosong dari Summary.
   - Gunakan *bullet points* (`- `) yang menjelaskan:
     - **APA** yang diubah (komponen/file utama).
     - **KENAPA** perubahan itu dilakukan (tujuan/masalah yang diselesaikan).
     - Dampak atau catatan teknis penting bagi pengembang lain.

### Langkah 5: Penyajian Siap Salin untuk GitHub Desktop
Agent wajib menyajikan draf commit dalam kotak format resmi berikut:

```markdown
📋 **Saran Commit Git (Salin ke GitHub Desktop):**
- **Summary:** `<type>(<scope>): <pesan imperatif ringkas>`
- **Description:**
  - Butir perubahan teknis 1 (APA & KENAPA)...
  - Butir perubahan teknis 2...
  - Butir perubahan teknis 3...
```

---

## 2. PANDUAN PENGOPERASIAN GITHUB DESKTOP BAGI USER

Sertakan tips berikut jika User membutuhkan panduan eksekusi di GitHub Desktop:
1. Buka aplikasi **GitHub Desktop**.
2. Pada panel kiri (*Changes*), periksa daftar file yang dicentang.
3. Salin baris **Summary** dari draf Agent ke kotak input atas GitHub Desktop.
4. Salin baris **Description** dari draf Agent ke kotak input bawah GitHub Desktop.
5. Klik tombol biru **"Commit to main"** (atau branch aktif).
6. Tekan tombol **"Push origin"** di bilah atas jika ingin mengirimnya ke GitHub.
