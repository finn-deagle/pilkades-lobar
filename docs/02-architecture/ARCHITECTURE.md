# System Architecture Document (SAD)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Arsitektur:** ISO/IEC/IEEE 42010 & C4 Model  
**Referensi Kebutuhan:** [REQUIREMENTS.md](../01-planning/REQUIREMENTS.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. PENDAHULUAN & TUJUAN ARSITEKTUR

### 1.1 Ringkasan Eksekutif Arsitektur
Sistem Informasi Rekapitulasi Pilkades Lombok Barat dirancang menggunakan arsitektur aplikasi web penuh (*full-stack serverless*) berbasis **Next.js App Router (TypeScript)** yang di-deploy pada **Vercel** (region `sin1`), didukung oleh **Supabase** sebagai platform basis data relasional **PostgreSQL**, layanan autentikasi Admin (**Supabase Auth / GoTrue**), dan penyimpanan objek privat (**Supabase Storage**) untuk bukti foto Formulir C1. Antarmuka dibangun dengan prinsip **Mobile-First** menggunakan Tailwind CSS agar optimal pada ponsel operator lapangan maupun desktop Admin.

### 1.2 Sasaran Kualitas Utama (Quality Attributes / Non-Functional Drivers)
- **Kinerja:** Waktu muat halaman rekap publik dan respons API input suara ditargetkan $\le 2\text{ detik}$ pada jaringan 4G standar dengan penempatan runtime serverless di region Singapura (`sin1`) serta kompresi gambar Form C1 di sisi klien sebelum unggah.
- **Skalabilitas:** Mendukung penuh 77 desa, hingga 1.540 TPS (77 desa × maksimal 20 TPS), dan 300+ calon kepala desa beserta ratusan akses bersamaan (*concurrent*) pada hari penghitungan suara menggunakan *connection pooling* Supavisor (port `6543`).
- **Keamanan:** Penegakan *Row Level Security (RLS)* di seluruh tabel PostgreSQL, isolasi RBAC ketat antara Publik, Operator, dan Admin, pencegahan duplikasi TPS melalui *unique constraint*, serta proteksi file Form C1 di *private bucket* dengan validasi *Magic Bytes* dan *Signed URL*.
- **Maintainability:** Pemisahan tegas antara *App Router Presentation/Route Handlers*, *Zod Validation Layer*, *Auth & Schedule Guard*, *Domain Services*, dan *Data Access Repositories*.

---

## 2. C4 MODEL ARSITEKTUR SISTEM

### 2.1 C4 Level 1: System Context Diagram
```mermaid
flowchart TD
    Admin["Admin Sistem (Panitia Kabupaten)"] -->|"Kelola Master, Jadwal, Mode Akses, Verifikasi & Koreksi C1 via HTTPS"| App["Sistem Rekapitulasi Pilkades Lobar"]
    Operator["Operator TPS / Desa"] -->|"Input Suara Live/Fix & Unggah Foto C1 via Browser HP"| App
    Publik["Masyarakat & Pimpinan (Publik)"] -->|"Pantau Rekap Sementara/Valid & Pemenang per Desa (Read-Only)"| App
    App <-->|"Query SQL Terproteksi RLS, Auth Admin & Signed Storage"| Supabase["Platform Supabase (PostgreSQL, GoTrue Auth, Private Storage)"]
```

### 2.2 C4 Level 2: Container Diagram
```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer (Mobile-First & Desktop Browser)"]
        WebClient["Next.js Web UI & Client Image Compressor (Tailwind CSS + Recharts)"]
    end

    subgraph AppLayer["Application Layer (Vercel Serverless - Region sin1)"]
        RSC["Next.js App Router (Public Rekap, Operator Portal, Admin Dashboard)"]
        API["REST API Route Handlers (/api/v1/*) & Auth/Schedule Guard"]
    end

    subgraph DataLayer["Storage & BaaS Layer (Supabase ap-southeast-1)"]
        MainDB[("PostgreSQL 16 + Supavisor Pooler (Port 6543) + RLS")]
        SupaAuth["Supabase Auth (GoTrue - Sesi Admin)"]
        SupaStorage[("Supabase Storage Private Bucket (c1-evidences)")]
    end

    WebClient -->|"HTTPS / JSON & Multipart Form"| RSC
    WebClient -->|"HTTPS / REST API (/api/v1/*)"| API
    MainDB -->|"Supabase Realtime / Smart Poll 15s (Live Badge & Toast Admin)"| WebClient
    RSC -->|"SSR Read (Anon / Admin Session)"| MainDB
    API -->|"@supabase/ssr & Service Role (Server-Only)"| MainDB
    API -->|"Verifikasi Sesi Admin"| SupaAuth
    API -->|"Upload Tervalidasi & Signed URL (300s)"| SupaStorage
```

### 2.3 C4 Level 3: Component Diagram (Modular Architecture)
```mermaid
flowchart LR
    Handler["Route Handler (/api/v1/*)"] --> Validator["Zod Strict Schema Validator"]
    Validator --> Guard["Auth & WITA Schedule Guard"]
    Guard --> Service["Domain Services (auth, settings, master, operators, tally, verification, recap, audit)"]
    Service --> Repo["Data Repositories (@supabase/ssr & Server Admin Client)"]
    Repo --> DB[("PostgreSQL + RLS & Views")]
    Service --> Storage["Storage Service (Private Bucket c1-evidences)"]
```

---

## 3. TECH STACK & ARCHITECTURAL DECISION RECORDS (ADR)

### 3.1 Ringkasan Pilihan Teknologi
| Komponen | Teknologi Terpilih | Versi / Lingkungan | Alasan Utama Pemilihan |
|---|---|---|---|
| **Frontend & UI** | Next.js App Router + React + Tailwind CSS | Next.js 15/16, TypeScript 5 | Mendukung SSR/RSC cepat untuk rekap publik, *mobile-first responsive styling*, dan *type safety* menyeluruh. |
| **Backend / API** | Next.js Route Handlers (`/api/v1/*`) + Zod | Node.js 20+ LTS (Vercel `sin1`) | Ekosistem terpadu tanpa server terpisah; validasi `.strict()` menutup celah *mass assignment*. |
| **Database & Storage** | Supabase (PostgreSQL 16, Auth, Storage) | Managed Cloud (`ap-southeast-1`) | Mendukung PostgreSQL relasional 3NF, *Row Level Security (RLS)*, *connection pooler* Supavisor, dan *private bucket*. |
| **Visualisasi Grafik** | Recharts / SVG Chart Ringan | React-compatible | Ringan di layar ponsel untuk grafik perbandingan suara per desa dengan label status yang jelas. |
| **Deployment & Hosting** | Vercel | Region `sin1` (Singapura) | Latensi rendah (< 25 ms ke Indonesia), *Preview Deployments* untuk QA Stage 6, dan *Instant Rollback*. |

### 3.2 ADR-001: Pemilihan Stack Next.js App Router, Supabase, dan Vercel (`sin1`)
- **Status:** Disetujui
- **Konteks:** Aplikasi membutuhkan pembangunan cepat, *mobile-first*, kemampuan menangani lonjakan akses saat penghitungan suara Pilkades di 77 desa, serta penyimpanan foto Form C1 yang aman.
- **Keputusan:** Menggunakan Next.js App Router (TypeScript) di Vercel region `sin1` yang terhubung ke Supabase (PostgreSQL + Storage + Auth) via `@supabase/ssr`.
- **Konsekuensi / Trade-offs:** Runtime Vercel bersifat *stateless* sehingga seluruh sesi dan status penguncian harus disimpan di PostgreSQL/cookie terenkripsi, serta koneksi serverless wajib melalui Supavisor Pooler (port `6543`).

### 3.3 ADR-002: Unified Operator Session Architecture (3 Mode Akses Tanpa Konflik)
- **Status:** Disetujui
- **Konteks:** Project Owner menginginkan fleksibilitas agar pimpinan dapat memilih metode masuk Operator yang paling sesuai di lapangan: Username & Password, Kode PIN Operator, Link Khusus Ber-Token (*Magic URL*), atau kombinasi ketiganya tanpa bentrok.
- **Keputusan:** Memisahkan mekanisme autentikasi Admin dan Operator secara bersih:
  1. **Admin** diautentikasi melalui **Supabase Auth** (`@supabase/ssr` cookie sesi) dan divalidasi terhadap tabel `admin_profiles`.
  2. **Operator** diverifikasi oleh endpoint `POST /api/v1/auth/operator/login` berdasarkan `system_settings.operator_auth_mode` (`PASSWORD`, `PIN`, `MAGIC_LINK`, atau `ALL`). Setelah kredensial valid, server menerbitkan **satu format cookie sesi terpadu** bernama `pilkades_op_session` (JWT bertanda tangan HMAC-SHA256 via `jose`, atribut `HttpOnly; Secure; SameSite=Lax`, durasi 12 jam) yang memuat `operator_id`, `village_id`, `tps_number`, dan `token_version`. Setiap request terproteksi Operator memverifikasi tanda tangan JWT serta mencocokkan `is_active = true` dan `token_version` di tabel `operators`.
- **Konsekuensi / Trade-offs:** Pergantian mode akses oleh Admin berlaku instan tanpa merusak struktur sesi, dan Admin dapat mencabut akses Operator seketika dengan mengubah `is_active = false` atau menaikkan `token_version`. Perlu menjaga kerahasiaan `OPERATOR_SESSION_SECRET` di environment server.

### 3.4 ADR-003: Anti-Duplikasi TPS via Composite Unique Key & State Machine
- **Status:** Disetujui
- **Konteks:** Operator dapat menginputkan suara bertahap secara *live* selama pemungutan/penghitungan, lalu mengunggah Form C1 dan melakukan *submit final*, tanpa risiko data TPS terkirim ganda akibat klik berulang atau petugas berbeda.
- **Keputusan:** Menerapkan constraint `UNIQUE (village_id, tps_number)` pada tabel `tps_submissions` dengan mesin status ketat:
  - `DRAFT`: dapat dibuat/diperbarui secara *idempotent UPSERT* oleh Operator selama jadwal terbuka.
  - `MENUNGGU_VERIFIKASI`: transisi satu arah dari `DRAFT` oleh Operator setelah seluruh calon terisi dan foto C1 terunggah; langsung mengunci akses edit Operator.
  - `TERVERIFIKASI`: hanya dapat dicapai oleh Admin setelah pemeriksaan atau koreksi terhadap bukti C1.
- **Konsekuensi / Trade-offs:** Nol risiko baris duplikat pada TPS yang sama; apabila Operator terlanjur *submit final* dengan angka keliru, perbaikan dilakukan melalui mekanisme koreksi Admin (`PATCH /api/v1/admin/verifications/{id}/correct`) yang tercatat di `audit_logs`.

### 3.5 ADR-004: Penyimpanan Foto Form C1 Aman (Private Bucket, Kompresi Klien, Magic Bytes & Server Re-encoding)
- **Status:** Disetujui
- **Konteks:** Foto Form C1 dari kamera ponsel berpotensi berukuran 4–10 MB dan rawan penyalahgunaan upload (*arbitrary file upload / webshell / polyglot / image bomb / kebocoran EXIF GPS*) jika tidak divalidasi dan disanitasi ulang.
- **Keputusan:** Di sisi klien (*browser HP*), gambar dikompresi otomatis via `<canvas>` (lebar maks `1600px`, target `< 1 MB`). Di sisi server (`/api/v1/operator/tps/c1-upload`), berkas divalidasi ukuran ($\le 5\text{ MB}$), *Magic Bytes* biner (hanya `JPEG`, `PNG`, `WebP`), batas dimensi piksel aman (`limitInputPixels` maks `6000×6000` px), lalu **di-decode dan di-encode ulang dengan `sharp`** (auto-orient + strip seluruh EXIF/GPS & payload *polyglot*), diberi nama UUID acak, dibatasi *rate limit* 10x/10 menit per operator, dan disimpan ke *Supabase Storage Private Bucket* `c1-evidences`. Admin melihat foto melalui *Signed URL* berdurasi 300 detik.
- **Konsekuensi / Trade-offs:** Folder `public/` bebas dari berkas unggahan pengguna dan waktu unggah di jaringan seluler lambat jauh lebih singkat; namun halaman verifikasi Admin memerlukan pemanggilan server untuk memperoleh *Signed URL* aktif.

### 3.6 ADR-005: Penguncian Jadwal Pelaksanaan Berbasis Zona Waktu WITA
- **Status:** Disetujui
- **Konteks:** Kabupaten Lombok Barat berada di zona waktu WITA (`Asia/Makassar`, UTC+8). Penentuan apakah hari ini adalah tanggal pelaksanaan harus konsisten terlepas dari pengaturan jam perangkat ponsel Operator atau server UTC Vercel.
- **Keputusan:** Seluruh pengecekan jendela input (`isInputWindowOpen`) dievaluasi di sisi server menggunakan tanggal kalender saat ini dalam zona waktu `Asia/Makassar` (`Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' })`) dibandingkan dengan `system_settings.election_date`, sekaligus memeriksa `system_settings.is_manually_closed = false`.
- **Konsekuensi / Trade-offs:** Operator tidak dapat mengakali penguncian jadwal dengan memundurkan/memajukan jam pada ponselnya.

### 3.7 ADR-006: Mekanisme Antrean Verifikasi Live & Monitoring Progres 77 Desa
- **Status:** Disetujui
- **Konteks:** Admin membutuhkan visibilitas instan terhadap TPS yang baru disubmit oleh Operator maupun desa/TPS yang belum melapor sama sekali tanpa harus memeriksa 77 desa secara manual satu per satu.
- **Keputusan:** Mengimplementasikan Paket Inti Monitoring & Notifikasi Verifikasi Admin secara native di Next.js + Supabase:
  1. **Verification Inbox (FIFO + Auto-Next):** Daftar verifikasi default memprioritaskan status `MENUNGGU_VERIFIKASI` berurutan dari yang paling lama menunggu (`submitted_at ASC`), disertai badge counter live di navigasi serta pengembalian `next_submission_id` agar setelah Admin menyetujui/mengoreksi 1 TPS, sistem otomatis memuat TPS berikutnya di antrean.
  2. **Pembaruan Live (Supabase Realtime + Smart Polling Fallback 15s):** Dasbor Admin berlangganan event perubahan `tps_submissions` melalui Supabase Realtime (dengan fallback polling otomatis setiap 15 detik bila WebSocket terputus) untuk menampilkan *toast notification* instan, memperbarui badge counter, dan memutar ping suara opsional (*mute/unmute*).
  3. **Papan Monitoring Matriks 77 Desa:** Menyediakan endpoint & tampilan khusus dengan 4 filter cepat (`Perlu Verifikasi`, `Sedang Draft`, `Belum Masuk`, `Selesai Valid 100%`) dan kotak mini status untuk setiap TPS (`1..tps_count`).
- **Konsekuensi / Trade-offs:** Nol biaya layanan pihak ketiga, latensi pemberitahuan ke Admin di bawah 2 detik saat koneksi aktif, dan tetap andal pada koneksi seluler/kantor yang tidak stabil berkat *polling fallback*.

---

## 4. POLA STRUKTUR KODE & DIREKTORI (`src/`)

```text
src/
├── app/
│   ├── (public)/                 # Route group publik (read-only rekap & pemenang)
│   │   ├── page.tsx              # Dasbor Rekapitulasi & Daftar Pemenang per Desa
│   │   └── desa/[id]/page.tsx    # Detail rekap per TPS & grafik suara suatu desa
│   ├── (operator)/               # Route group Operator mobile-first
│   │   └── operator/
│   │       ├── login/page.tsx    # Portal masuk adaptif (Password / PIN / Magic Link)
│   │       └── page.tsx          # Pemilih Desa/TPS & Form Input Live + Upload C1
│   ├── (admin)/                  # Route group Admin terproteksi Supabase Auth
│   │   └── admin/
│   │       ├── login/page.tsx    # Login Admin
│   │       ├── page.tsx          # Ringkasan & Antrean Verifikasi C1
│   │       ├── master/page.tsx   # Kelola Desa, TPS, Calon & Import Excel
│   │       ├── operators/page.tsx# Kelola Akun, PIN & Magic Link Operator
│   │       └── settings/page.tsx # Pengaturan Tanggal, Mode Akses & Tutup Pilkades
│   ├── api/v1/                   # RESTful Route Handlers
│   ├── layout.tsx                # Root layout (Font Inter, metadata, viewport mobile)
│   ├── globals.css               # Konfigurasi Tailwind CSS & design tokens
│   └── error.tsx                 # Global error boundary UI
├── components/
│   ├── ui/                       # Komponen primitif (Button, Input, Card, Badge, Modal)
│   └── shared/                   # Komponen bisnis (RecapChart, TpsGrid, C1Viewer, StatusBadge)
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client (@supabase/ssr)
│   │   ├── server.ts             # Server client (@supabase/ssr)
│   │   ├── middleware.ts         # Session refresh helper
│   │   └── admin.ts              # Server-only service role client (DILARANG di client)
│   ├── auth/
│   │   ├── operator-session.ts   # Sign & verify JWT cookie pilkades_op_session
│   │   └── guards.ts             # RBAC & Schedule WITA guard helpers
│   └── utils.ts                  # Helper cn, format angka/tanggal WITA
├── modules/                      # Lapisan layanan domain (Service + Repository + Zod DTO)
│   ├── auth/
│   ├── settings/
│   ├── master/
│   ├── operators/
│   ├── tally/
│   ├── verification/
│   ├── recap/
│   └── audit/
└── shared/
    ├── types/                    # Definisi tipe TypeScript & generated Supabase types
    └── utils/                    # Kompresi gambar C1, error formatter, validasi magic bytes
```

---

## 5. TRACEABILITY MATRIX (KEBUTUHAN $\to$ KOMPONEN ARSITEKTUR)

| ID Kebutuhan SRS | Modul / Komponen Terkait | Penanggung Jawab Layer |
|---|---|---|
| `SRS-INT-001` – `SRS-INT-003` | `app/(public)/`, `app/(operator)/`, `components/shared/` | Presentation Layer (Mobile-First UI) |
| `SRS-INT-010` | `modules/tally/storage.service.ts` + Bucket `c1-evidences` | Storage & Service Layer |
| `SRS-FNC-001`, `SRS-FNC-002` | `modules/master/` (`districts`, `villages`, `candidates`) | Service & Repository Layer |
| `SRS-FNC-003` | `modules/operators/` (`operators` credentials & rotation) | Service & Repository Layer |
| `SRS-FNC-010`, `SRS-FNC-011`, `SRS-FNC-012` | `modules/settings/` + `lib/auth/guards.ts` (`system_settings`) | Guard, Service & Data Layer |
| `SRS-FNC-020`, `SRS-FNC-021`, `SRS-FNC-022` | `modules/tally/` (`tps_submissions`, `tps_vote_entries`) | Service, Storage & Repository Layer |
| `SRS-FNC-030`, `SRS-FNC-031` | `modules/verification/` + `modules/audit/` | Service & Audit Layer |
| `SRS-FNC-040`, `SRS-FNC-041` | `modules/recap/` + Views `v_village_*` | Data & Presentation Layer |
| `SRS-NFR-001` – `SRS-NFR-003` | Vercel `sin1`, Supavisor Pooler, Client Compression, Unique Key | Infrastructure & Data Layer |
| `SRS-SEC-001` – `SRS-SEC-003` | Zod `.strict()`, `lib/auth/`, RLS PostgreSQL, Magic Bytes Validator | Security, Middleware & Data Layer |
