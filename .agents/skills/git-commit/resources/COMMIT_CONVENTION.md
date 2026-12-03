# Referensi Cepat Konvensi Git Commit (Conventional Commits Cheat Sheet)

Dokumen ini adalah lembar contekan ringkas (*quick cheat sheet*) untuk klasifikasi tipe, penentuan scope, dan kata kerja imperatif standar.

---

## 1. Matriks Tipe & Kenaikan Versi SemVer

| Tipe | Kategori | Deskripsi Singkat | Dampak SemVer |
|---|---|---|---|
| `feat` | Fitur Baru | Menambahkan kapabilitas baru bagi pengguna atau API | MINOR (`v1.1.0`) |
| `fix` | Bug Fix | Memperbaiki fungsionalitas yang rusak atau error | PATCH (`v1.0.1`) |
| `sec` | Keamanan | Menambal celah keamanan, sanitasi data, atau aturan RLS | PATCH (`v1.0.1`) |
| `perf` | Performa | Mengoptimalkan eksekusi kode, query DB, atau ukuran bundle | PATCH (`v1.0.1`) |
| `refactor`| Struktur Kode | Mengubah kode tanpa menambah fitur dan tanpa fix bug | Tidak naik versi |
| `style` | Formatting | Spasi, indentasi, titik koma (tanpa ubah logika) | Tidak naik versi |
| `test` | Pengujian | Menambah/memodifikasi unit test, integration test | Tidak naik versi |
| `docs` | Dokumentasi | Mengubah file Markdown, panduan, atau komentar kode | Tidak naik versi |
| `build` | Build Tooling | Konfigurasi package manager, tsconfig, bundler | Tidak naik versi |
| `ci` | CI/CD | GitHub Actions, pipeline Vercel, automated workflows | Tidak naik versi |
| `chore` | Pemeliharaan | Update dependensi, gitignore, file housekeeping | Tidak naik versi |
| `revert`| Pembatalan | Membatalkan satu atau lebih commit sebelumnya | Tergantung target |

---

## 2. Katalog Scope Baku Pakem Framework

### Scope Berdasarkan Tahapan SDLC:
- `stage-1` : Discovery, SRS, SyRS, Scope, Context of Use
- `stage-2` : Architecture, C4 Model, Database Schema, API Spec, UI/UX Design
- `stage-3` : Implementation Planning, Golden Templates, Reusable Utilities
- `stage-4` : Scaffolding, Setup, Environment Configuration, Agent Tooling
- `stage-5` : Feature Development (disarankan menggunakan nama modul fitur)
- `stage-6` : Quality Assurance, Test Documentation, SQA Audit
- `stage-7` : Release, User Manual, Operations, Deployment Plan

### Scope Berdasarkan Domain Bisnis (Contoh):
- `auth` : Autentikasi, otorisasi, sesi, OAuth, JWT, MFA
- `tickets` : Manajemen tiket, komentar, status, assignment
- `users` : Pengelolaan akun, role, permission, user profile
- `dashboard` : Tampilan ringkasan, widget statistik, analitik

### Scope Berdasarkan Lapisan Teknis:
- `db` : Migrasi skema, tabel, foreign keys, indeks
- `rls` : Kebijakan Row Level Security di PostgreSQL/Supabase
- `api` : Endpoint RESTful, server actions, route handlers
- `ui` : Komponen visual, layout, formulir, modal, styling

---

## 3. Kata Kerja Imperatif Baku (Bahasa Indonesia & English)

| Aksi | Bahasa Indonesia | English |
|---|---|---|
| Menambah fitur baru | `buat`, `tambahkan`, `implementasikan` | `add`, `create`, `implement` |
| Memperbaiki bug | `perbaiki`, `tangani`, `cegah` | `fix`, `resolve`, `handle`, `prevent` |
| Mengamankan sistem | `amankan`, `batasi`, `enkripsi` | `secure`, `restrict`, `encrypt` |
| Mengoptimasi kode | `optimalkan`, `percepat`, `kompres` | `optimize`, `speedup`, `compress` |
| Menata ulang kode | `sederhanakan`, `pisahkan`, `pindahkan` | `refactor`, `simplify`, `extract` |
| Merapikan tampilan | `rapikan`, `sesuaikan`, `format` | `format`, `adjust`, `style` |
| Mengubah dokumen | `susun`, `perbarui`, `lengkapi` | `update`, `document`, `complete` |
| Memperbarui sistem | `inisialisasi`, `konfigurasi`, `pasang` | `setup`, `configure`, `install` |

---

## 4. Checklist Pra-Commit (30 Detik)

Sebelum menekan tombol commit di GitHub Desktop, pastikan:
- [ ] Tidak ada file `.env`, password, atau API key rahasia yang tercentang.
- [ ] Kode sudah lolos compile/type-check (0 syntax error).
- [ ] Perubahan hanya mencakup 1 topik/task (bersifat atomik).
- [ ] Subjek commit ringkas (< 72 karakter) dan menggunakan kata kerja imperatif.
- [ ] Deskripsi menjelaskan **APA** dan **KENAPA**, bukan sekadar daftar nama file.
