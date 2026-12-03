# [Nama Proyek / Aplikasi]

> [Satu kalimat ringkas yang menjelaskan fungsi dan nilai utama aplikasi ini bagi pengguna].

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## 1. IKHTISAR SISTEM & FITUR UTAMA

[Jelaskan sistem secara komprehensif, konteks penggunaan, serta masalah bisnis yang diselesaikan].

### Fitur Kunci:
- **[Fitur 1]:** [Deskripsi fitur].
- **[Fitur 2]:** [Deskripsi fitur].
- **[Fitur 3]:** [Deskripsi fitur].
- **Keamanan & Kepatuhan:** Proteksi otentikasi role-based (RBAC), Row Level Security (RLS), dan enkripsi data sensitif (UU No. 27/2022 PDP).

---

## 2. TECH STACK & ARSITEKTUR

- **Frontend & Server Actions:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database & BaaS:** Supabase (PostgreSQL 16+, Supavisor Connection Pooler, RLS)
- **State Management & Validasi:** Zod Schema Validation
- **Deployment Platform:** Vercel (Region `sin1` - Singapura)

Dokumentasi arsitektur multi-perspektif (C4 Model Level 1-3) dapat dilihat pada [docs/02-architecture/ARCHITECTURE.md](docs/02-architecture/ARCHITECTURE.md).

---

## 3. PANDUAN MEMULAI & INSTALASI (LOCAL DEVELOPMENT)

### 3.1 Prasyarat Sistem
- Node.js v20.x LTS atau lebih baru
- Package Manager: `pnpm` (direkomendasikan) atau `npm`
- Akun Supabase (atau Docker Desktop untuk Supabase Local CLI)

### 3.2 Langkah Instalasi

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/[username]/[repo-name].git
   cd [repo-name]
   ```

2. **Pasang dependensi:**
   ```bash
   pnpm install
   ```

3. **Konfigurasi Environment Variables:**
   Salin file template environment:
   ```bash
   cp .env.example .env.local
   ```
   Lengkapi kredensial Supabase dan database Anda di `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL="https://[project-id].supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOi..."
   DATABASE_URL="postgresql://postgres.[id]:[pass]@[host]:6543/postgres?pgbouncer=true"
   ```

4. **Jalankan Migrasi Database:**
   ```bash
   npx supabase migration up
   ```

5. **Jalankan Server Pengembangan (Dev Server):**
   ```bash
   pnpm dev
   ```
   Buka peramban di [http://localhost:3000](http://localhost:3000).

---

## 4. SKRIP TERMINAL YANG TERSEDIA

| Perintah | Deskripsi |
|---|---|
| `pnpm dev` | Menjalankan aplikasi pada mode development dengan hot reload |
| `pnpm build` | Memeriksa type safety dan mengompilasi aplikasi untuk produksi |
| `pnpm start` | Menjalankan server aplikasi hasil build produksi |
| `pnpm lint` | Menjalankan linter ESLint untuk audit kualitas kode |
| `pnpm test` | Menjalankan test suite otomatis |

---

## 5. DOKUMENTASI LENGKAP PROYEK

Seluruh dokumentasi spesifikasi rekayasa perangkat lunak tersimpan rapi berdasarkan tahapan:
- [Spesifikasi Kebutuhan Sistem (SRS IEEE 830)](docs/01-planning/REQUIREMENTS.md)
- [Arsitektur Sistem & C4 Model](docs/02-architecture/ARCHITECTURE.md)
- [Skema Database & RLS](docs/02-architecture/DATABASE_SCHEMA.md)
- [Panduan Pengguna (User Manual IEEE 1063)](docs/05-operations/USER_MANUAL.md)
- [SOP Operasional & Pemeliharaan (IEEE 1219)](docs/05-operations/OPERATIONS.md)
- [Catatan Rilis (Changelog)](CHANGELOG.md)

---

## 6. LISENSI
Proyek ini dilindungi di bawah lisensi [MIT](LICENSE).
