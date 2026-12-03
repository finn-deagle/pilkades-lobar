# Knowledge Base: Standar Tata Kelola Git Commit & Alur Kerja Version Control
**Standar Resmi:** Conventional Commits v1.0.0, The 7 Rules of Great Git Commits, & Semantic Versioning (SemVer 2.0.0)  
**Tujuan:** Panduan komprehensif penulisan commit yang bersih, atomik, informatif, dan terstandarisasi untuk developer dan AI Agent di lingkungan GitHub Desktop & Git CLI.

---

## 1. FILOSOFI & NILAI UTAMA GIT COMMIT

Dalam rekayasa perangkat lunak modern, pesan commit bukan sekadar formalitas catatan harian, melainkan **dokumentasi abadi sejarah sistem**. Kode sumber menjelaskan *BAGAIMANA (HOW)* sistem bekerja, sedangkan riwayat Git menjelaskan *APA (WHAT)* yang berubah dan *KENAPA (WHY)* perubahan itu dilakukan.

### 1.1 Prinsip Atomisitas (Atomic Commits)
> **Aturan Utama:**  
> Satu commit hanya boleh menyelesaikan **satu tujuan logis tunggal (*Single Logical Responsibility*)**.

- **✅ Commit Atomik:** Anda menambahkan skema database tiket dalam 1 commit, lalu membuat form UI tiket di commit berikutnya.
- **❌ Monolithic Commit (Anti-Pattern):** Anda koding seharian lalu menggabungkan pembuatan database, perbaikan navbar, penambahan tombol login, dan perbaikan typo dalam 1 commit raksasa bertuliskan *"update hari ini"*.

### 1.2 Membedakan COMMIT dan PUSH
Banyak developer mengira commit harus selalu dibarengi dengan push. Ini keliru:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                      COMMIT vs PUSH STRATEGY                           │
├───────────────────────────────────┬────────────────────────────────────┤
│ COMMIT (Simpan Lokal di Komputer) │ Dilakukan SERING (Per Task Logis)  │
│                                   │ Sebagai "Save Point" aman & privat │
├───────────────────────────────────┼────────────────────────────────────┤
│ PUSH (Kirim ke Cloud GitHub)      │ Dilakukan saat STABIL & TERVERIFIKASI│
│                                   │ (Per Modul / di akhir sesi harian) │
└───────────────────────────────────┴────────────────────────────────────┘
```

* **Commit:** Bersifat lokal, instan, gratis, tidak butuh internet, dan menjadi jaring pengaman (*rollback point*) jika eksperimen kode Anda gagal.
* **Push:** Mempublikasikan seluruh tumpukan commit lokal ke server cloud GitHub agar rekan tim bisa melihatnya dan kode aman dari kerusakan perangkat.

---

## 2. ANATOMI BAKU CONVENTIONAL COMMITS (V1.0.0)

Format standar yang digunakan oleh organisasi perangkat lunak kelas dunia (Google, Microsoft, Angular, dll.):

```text
<type>[optional scope]: <description/subject>

[optional body: penjelasan lebih detail]

[optional footer: referensi task, issue, atau breaking change]
```

### Pemetaan di Antarmuka GitHub Desktop:
- **Kotak Input Atas (Summary / Judul):** Diisi `<type>(<scope>): <description>` (Maksimal 50–72 karakter).
- **Kotak Input Bawah (Description / Isi):** Diisi `[body]` (Penjelasan bullet-point mengenai *what* dan *why*).

```text
┌────────────────────────────────────────────────────────────────┐
│ GitHub Desktop Commit Box                                      │
├────────────────────────────────────────────────────────────────┤
│ Summary:                                                       │
│ feat(tickets): implementasi server action pembuatan tiket baru │
├────────────────────────────────────────────────────────────────┤
│ Description:                                                   │
│ - Menambahkan validasi schema Zod pada src/actions/tickets.ts │
│ - Mengintegrasikan session SSR Supabase untuk user_id          │
│ - Menangani pesan error validasi menggunakan toast alert       │
└────────────────────────────────────────────────────────────────┘
```

---

## 3. KATALOG TIPE COMMIT BAKU (`<type>`)

Setiap commit wajib diawali dengan salah satu tipe baku berikut. Tipe ini terhubung langsung dengan siklus rilis dan kenaikan versi (*Semantic Versioning*):

| Tipe (`type`) | Peran & Kapan Digunakan | Kenaikan SemVer |
|---|---|---|
| **`feat`** | Menambahkan fitur baru yang berdampak pada pengguna/API. | **MINOR** (`v1.1.0`) |
| **`fix`** | Memperbaiki bug atau malfungsi fungsionalitas kode. | **PATCH** (`v1.0.1`) |
| **`docs`** | Pembaruan dokumentasi murni (SRS, README, manual, komentar kode). | Tidak naik versi |
| **`style`** | Format kode (spasi, indentasi, titik koma) tanpa mengubah logika. | Tidak naik versi |
| **`refactor`**| Perombakan struktur kode tanpa menambah fitur dan tanpa fix bug. | Tidak naik versi |
| **`perf`** | Optimalisasi kode yang terbukti meningkatkan performa/kecepatan. | **PATCH** (`v1.0.1`) |
| **`test`** | Menambah atau memodifikasi unit test, integration test, atau mock. | Tidak naik versi |
| **`build`** | Perubahan sistem build, package manager, tsconfig, bundler. | Tidak naik versi |
| **`ci`** | Konfigurasi otomatisasi CI/CD (GitHub Actions, Vercel configs). | Tidak naik versi |
| **`chore`** | Tugas pemeliharaan rutin, perbarui dependensi, .gitignore. | Tidak naik versi |
| **`sec`** | Penambalan celah keamanan atau aturan proteksi data (RLS/Auth). | **PATCH** (`v1.0.1`) |
| **`revert`**| Membatalkan commit sebelumnya karena terjadi kesalahan/regresi. | Tergantung commit |

---

## 4. STANDAR PEMILIHAN SCOPE (`<scope>`)

Scope bersifat opsional tetapi **sangat dianjurkan** untuk memperjelas konteks area proyek yang terdampak.

### 4.1 Scope Berdasarkan Tahapan SDLC Pakem Framework
- `stage-1` : Perubahan pada dokumen kebutuhan (IEEE 830 / 1233).
- `stage-2` : Perubahan pada arsitektur, database schema, atau UI/UX design.
- `stage-3` : Perubahan pada rencana implementasi & task breakdown.
- `stage-4` : Inisialisasi proyek, instalasi dependensi, dan verifikasi baseline.
- `stage-6` : Pengujian fungsionalitas, test plan, dan QA report.
- `stage-7` : Rilis final, user manual, deployment plan, dan operations.

### 4.2 Scope Berdasarkan Domain Bisnis & Modul Aplikasi (Stage 5)
- `auth` : Login, logout, registrasi, session JWT, OAuth, middleware proteksi.
- `tickets` : Domain tiket helpdesk (create, list, assign, status update).
- `users` : Pengelolaan profil pengguna, role, dan hak akses.
- `payments` : Transaksi, invoice, integrasi gateway pembayaran.
- `dashboard` : Tampilan ringkasan metrik, grafik, dan analitik.

### 4.3 Scope Berdasarkan Lapisan Teknis Arsitektur
- `db` : Migrasi skema database, seeders, atau relasi tabel.
- `rls` : Aturan Row Level Security di database Supabase/PostgreSQL.
- `api` : Route Handlers, endpoint RESTful, kontrak JSON.
- `ui` : Komponen visual tombol, modal, layout, styling Tailwind.

---

## 5. TUJUH ATURAN EMAS COMMIT (THE 7 GOLDEN RULES)

Standar ini dirumuskan oleh *Chris Beams* dan menjadi panduan resmi Git Project:

### Aturan 1: Pisahkan Subject dan Body dengan Baris Kosong
Selalu berikan satu baris spasi kosong antara baris judul (Summary) dan paragraf rincian (Description). Tanpa baris kosong, tools seperti GitHub akan menganggap seluruh teks sebagai satu judul panjang yang berantakan.

### Aturan 2: Batasi Subject Line Maksimal 50–72 Karakter
Judul commit harus padat dan lugas. Jika Anda kesulitan merangkum dalam 50–72 karakter, kemungkinan besar commit Anda mencakup terlalu banyak hal dan harus dipecah menjadi beberapa commit atomik.

### Aturan 3: Gunakan Kalimat Perintah Imperatif (*Imperative Mood*)
Tulis judul seolah-olah Anda memberikan instruksi kepada Git untuk melakukan sesuatu pada kode.
- **✅ Benar (Imperatif):**
  - `feat(auth): add google oauth login support`
  - `docs(stage-1): rampungkan spesifikasi kebutuhan ieee 830`
  - `fix(tickets): cegah submit ganda pada form tiket`
- **❌ Salah (Bentuk Lampau / Sedang Berjalan):**
  - `feat(auth): added google oauth login support` *(Bentuk lampau)*
  - `feat(auth): adding google oauth login` *(Bentuk gerund/sedang)*
  - `docs(stage-1): sudah selesai membuat srs` *(Bercerita santai)*

### Aturan 4: Jangan Mengakhiri Subject Line dengan Tanda Titik
Subject line adalah tajuk/judul ringkas, bukan kalimat paragraf penutup.

### Aturan 5: Gunakan Huruf Kecil pada Tipe dan Deskripsi Subject
Format: `type(scope): subject` diawali huruf kecil secara konsisten:
- ✅ `fix(ui): perbaiki overflow teks pada kartu dashboard`
- ❌ `Fix(UI): Perbaiki Overflow Teks Pada Kartu Dashboard.`

### Aturan 6: Bungkus Body pada 72 Karakter (Wrap Text)
Di kotak Description GitHub Desktop, gunakan poin-poin (*bullet points*) yang ringkas dan mudah dibaca secara vertikal.

### Aturan 7: Gunakan Body untuk Menjelaskan *WHAT* dan *WHY*, Bukan *HOW*
Baris kode (*git diff*) sudah menjelaskan *BAGAIMANA (HOW)* Anda menulisnya. Gunakan deskripsi commit untuk menjelaskan:
1. **Masalah apa yang sedang diselesaikan?**
2. **Kenapa solusi ini yang dipilih?**
3. **Efek samping atau catatan penting bagi pengembang lain.**

---

## 6. KATALOG CONTOH COMMIT PER TAHAP PAKEM FRAMEWORK

Berikut adalah panduan contoh nyata yang bisa langsung dijadikan rujukan pada setiap tahapan proyek:

### 6.1 Stage 1: Discovery & Requirements
```text
docs(stage-1): rampungkan spesifikasi kebutuhan sistem ieee 830

- Menyusun 12 butir kebutuhan fungsional (SRS-FNC-001 s/d 012) pada REQUIREMENTS.md
- Menetapkan batasan sistem in-scope dan out-of-scope pada SCOPE.md
- Mendefinisikan 2 persona pengguna (Staf & Teknisi) pada CONTEXT_OF_USE.md
```

### 6.2 Stage 2: System Architecture & UI/UX Design
```text
docs(stage-2): rancang arsitektur c4 model & skema 3nf supabase

- Merancang diagram C4 Level 1-3 pada ARCHITECTURE.md
- Menyusun skema 3NF tabel users, tickets, dan comments pada DATABASE_SCHEMA.md
- Menetapkan aturan isolasi Row Level Security (RLS) pada SECURITY_DESIGN.md
- Melengkapi sitemap dan wireframe navigasi pada UI_UX_DESIGN.md
```

### 6.3 Stage 3: Implementation Planning
```text
docs(stage-3): susun rencana implementasi & golden code templates

- Memecah pengerjaan sistem menjadi 15 task modular (TSK-IMP-001 s/d 015)
- Menyusun Golden Code Template untuk Server Action dan form handling
- Menetapkan cetak biru fungsi reusable utilities di IMPLEMENTATION_PLAN.md
```

### 6.4 Stage 4: Project Setup & Scaffolding
```text
chore(setup): inisialisasi nextjs app router & konfigurasi supabase

- Scaffolding Next.js v15 dengan TypeScript, Tailwind CSS, dan ESLint
- Memasang dependensi resmi @supabase/ssr dan @supabase/supabase-js
- Menyiapkan wrapper koneksi aman di src/lib/supabase/ (client, server, middleware)
- Memverifikasi build baseline runnable dengan 0 error kompilasi
```

### 6.5 Stage 5: Feature Development (Per-Task Atomic Commits)

#### A. Task Database:
```text
feat(tickets): buat migrasi tabel tickets dan kebijakan rls

- Menambahkan skrip migrasi SQL untuk tabel tickets dengan primary key UUIDv7
- Mengaktifkan Row Level Security (RLS) untuk membatasi akses per organisasi
- Menambahkan indeks B-Tree pada kolom foreign key organization_id dan created_by
```

#### B. Task Logika Backend / Server Action:
```text
feat(tickets): buat server action validasi input pembuatan tiket

- Menambahkan skema validasi Zod untuk payload formulir tiket
- Mengintegrasikan session SSR Supabase untuk menangkap auth.uid() pelapor
- Mengembalikan response terstandarisasi { success: boolean, data?: any, error?: string }
```

#### C. Task Antarmuka Pengguna (UI):
```text
feat(tickets): buat halaman form tiket baru dengan validasi interaktif

- Mengimplementasikan komponen form input dengan Tailwind CSS di src/app/tickets/new/page.tsx
- Menambahkan feedback loading state saat proses pengiriman tiket
- Menampilkan pesan toast error jika input pengguna tidak memenuhi validasi Zod
```

#### D. Penambalan Bug (Bugfix):
```text
fix(tickets): tangani error null pointer saat data lampiran kosong

- Menambahkan optional chaining pada pembacaan properti attachments
- Memastikan array kosong [] dikembalikan jika tiket tidak memiliki berkas lampiran
```

### 6.6 Stage 6: Quality Assurance & Testing
```text
test(qa): implementasi test suite verifikasi rls & validasi form

- Menambahkan kasus uji coba penetrasi akses data lintas tenant (harus 403)
- Menambahkan unit test validasi skema form tiket untuk input malicious
- Mencatat seluruh bukti uji coba terminal pada docs/04-quality/QA_REPORT.md
```

### 6.7 Stage 7: Finalization, Handover & Release
```text
chore(release): rilis versi perdana v1.0.0 sistem helpdesk

- Menyusun panduan pengguna interaktif pada USER_MANUAL.md (IEEE 1063)
- Menyusun SOP backup dan pemulihan bencana pada OPERATIONS.md (IEEE 1219)
- Merangkum seluruh riwayat perubahan ke dalam CHANGELOG.md
- Menyiapkan konfigurasi vercel.json untuk deployment produksi
```

---

## 7. DAFTAR ANTI-PATTERN (KEBIASAAN BURUK YANG HARUS DIHINDARI)

| Kebiasaan Buruk | Mengapa Berbahaya? | Solusi Benar |
|---|---|---|
| **Pesan Malas:** `"update"`, `"wip"`, `"fix"`, `"commit"` | Menghilangkan konteks sejarah. 2 minggu kemudian tidak ada yang tahu apa isi commit tersebut. | Tulis spesifik: `fix(auth): tangani token expired saat refresh session`. |
| **Monolithic Commit:** Menumpuk 5 fitur berbeda dalam 1 commit raksasa | Jika 1 fitur rusak, Anda tidak bisa membatalkan (*revert*) fitur itu saja tanpa merusak fitur lainnya. | Pecah menjadi beberapa commit atomik per task. |
| **Commit Kredensial Sensitif:** Commit file `.env` atau API Key | Sekali rahasia ter-push ke GitHub, rahasia tersebut tersimpan di Git history selamanya dan rentan dieksploitasi bot penyerang. | Selalu masukkan file environment ke `.gitignore`. |
| **Commit Kode Rusak (*Broken Build*):** Commit saat kode masih ada syntax/type error | Merusak lingkungan pengujian rekan tim dan memicu kegagalan pipeline CI/CD. | Pastikan aplikasi lolos linter & compile sebelum commit. |

---

## 8. LEMBAR CONTEKAN CEPAT (QUICK REFERENCE CHEAT SHEET)

Jika Anda sedang terburu-buru di depan GitHub Desktop, gunakan rumus cepat 3 detik ini:

$$\text{Summary} = \mathbf{type}(\mathbf{scope}):\ \text{kalimat perintah ringkas}$$

- Tambah halaman/fitur baru? 👉 `feat(modul): tambahkan ...`
- Perbaiki error/bug? 👉 `fix(modul): perbaiki ...`
- Tulis/ubah dokumen? 👉 `docs(tahap): perbarui ...`
- Ubah tampilan tanpa ubah fungsi? 👉 `style(komponen): rapikan ...`
- Rombak struktur kode? 👉 `refactor(layanan): sederhanakan ...`
- Percepat query/proses? 👉 `perf(query): optimalkan ...`
- Tambah pengujian? 👉 `test(modul): tambahkan uji ...`
- Update package/config/gitignore? 👉 `chore(deps): perbarui ...`
- Amankan RLS/Auth? 👉 `sec(rls): batasi ...`

