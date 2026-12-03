# Knowledge Base: Standar Arsitektur, Integrasi Multi-Stack, RLS & Audit Supabase
**Teknologi:** Supabase (Managed PostgreSQL, Auth, Storage, Realtime, pgvector & Supavisor)  
**Tujuan:** Panduan operasional baku desain keamanan & otorisasi di **Stage 2 (Architecture)**, inisialisasi lingkungan lokal & cloud di **Stage 4 (Setup)**, konvensi integrasi multi-stack (Next.js, Python, Laravel) serta RLS di **Stage 5 (Development)**, mitigasi kebocoran kredensial dan kepatuhan UU PDP/BSSN, serta indikator audit baku di **Stage 6 (QA & Testing)**.

---

## 1. IKHTISAR TEKNIS & PERAN DALAM ARSITEKTUR SISTEM

Supabase adalah platform *Backend-as-a-Service (BaaS)* berbasis **100% PostgreSQL standar**. Supabase tidak mengunci data pengembang (*no vendor lock-in*), karena seluruh skema, fungsi, ekstensi, dan tabel dapat diekspor langsung menggunakan perintah standar `pg_dump`.

### Dua Jalur Akses Data dalam Supabase:
```text
┌─────────────────────────────────────────────────────────────────┐
│                        APLIKASI KLIEN                           │
├───────────────────────────────┬─────────────────────────────────┤
│    Jalur 1: SDK Supabase      │      Jalur 2: Native SQL        │
│   (@supabase/ssr, python)     │    (Drizzle, Prisma, Eloquent)  │
└───────────────┬───────────────┴────────────────┬────────────────┘
                │ HTTPS / WSS                    │ TCP (Port 6543 / 5432)
                ▼                                ▼
┌───────────────────────────────┐ ┌───────────────────────────────┐
│     PostgREST / GoTrue        │ │      Supavisor Pooler         │
│  (Auth, Storage, Realtime)    │ │   (Transaction Connection)    │
└───────────────┬───────────────┘ └──────────────┬────────────────┘
                │                                │
                ▼                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                 PostgreSQL Core Engine                          │
│     - Row Level Security (RLS)    - pgvector (AI Embeddings)    │
│     - Relational Schema (3NF)     - Triggers & Functions        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. PANDUAN INISIALISASI & SETUP LINGKUNGAN (STAGE 4 SETUP)

### 2.1 PROTOKOL WAJIB INTEGRASI AI CODING AGENT & TOOLING RESMI (MANDATORY BEFORE CODING)

> ⚠️ **ATURAN MUTLAK AGENT (MANDATORY AGENT INTEGRATION):**  
> Mengacu pada dokumentasi resmi [Supabase AI Tools](https://supabase.com/docs/guides/ai-tools), sebelum menulis baris kode fitur pertama di Stage 5, Agent **WAJIB** menyelesaikan 3 langkah integrasi resmi berikut:

#### Langkah 1: Pemasangan Plugin Supabase untuk AI Coding Agent
Agent wajib menginstal plugin resmi yang membungkus **Supabase MCP Server** dan **Agent Skills** ke dalam environment pengembang:
```bash
# Otomatis mendeteksi dan mengonfigurasi AI Coding Agent (Cursor, Claude Code, Antigravity, Copilot):
npx plugins add supabase-community/supabase-plugin --scope project
```
*Fungsi:* Menghubungkan AI Agent langsung ke database Supabase via Model Context Protocol (MCP) untuk inspeksi skema langsung, pembacaan log dev, dan eksekusi query verifikasi.

#### Langkah 2: Pemasangan Supabase Agent Skills Resmi
Agent wajib memasang paket keterampilan prosedural Supabase untuk meminimalkan halusinasi dan memastikan kepatuhan koding PostgreSQL:
```bash
# Memasang seluruh paket keterampilan resmi Supabase:
npx skills add supabase/agent-skills

# Untuk memperbarui dependensi keterampilan di masa mendatang:
npx skills update
```
*Keahlian yang didapat Agent:* Panduan otomatis penulisan SQL berkinerja tinggi, manajemen indeks PostgreSQL, mitigasi bypass RLS, dan pola terbaru `@supabase/ssr`.

#### Langkah 3: Sinkronisasi Aturan AI Prompts Resmi ke `AGENTS.md`
Agent wajib menambahkan blok aturan panduan Supabase ke file `AGENTS.md` (atau `.cursor/rules/`, `.github/copilot-instructions.md`, `GEMINI.md`) yang mengadopsi standar resmi [Supabase AI Prompts](https://supabase.com/docs/guides/ai-tools/ai-prompts):
```markdown
### Supabase Agent Guidelines & Coding Rules
1. **Next.js Auth & SSR:** Wajib menggunakan `@supabase/ssr` dengan penanganan cookie terkini. DILARANG menggunakan library usang `@supabase/auth-helpers-nextjs`.
2. **Row Level Security (RLS):** Setiap tabel baru WAJIB mengaktifkan `ENABLE ROW LEVEL SECURITY`. Tulis policy terpisah secara eksplisit per operasi (`SELECT`, `INSERT`, `UPDATE`, `DELETE`). Operasi `UPDATE` dan `INSERT` wajib menyertakan klausa `WITH CHECK`.
3. **PostgreSQL Functions:** Gunakan default `SECURITY INVOKER` kecuali memerlukan eskalasi izin. Selalu tetapkan `SET search_path = ''` untuk mencegah search-path hijacking.
4. **Skrip Migrasi CLI:** Format nama migrasi wajib mematuhi standar penomoran ISO/CLI: `YYYYMMDDHHmmss_nama_fitur.sql`.
```

---

### 2.2 Opsi Inisialisasi Proyek Next.js + Supabase (Quickstart Reference)
Mengacu pada panduan resmi [Supabase Next.js Quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs), ada 2 metode inisialisasi yang didukung:

#### Opsi A: Menggunakan Template Resmi Supabase (Direkomendasikan untuk Rapid Prototyping)
```bash
npx create-next-app -e with-supabase
```
*Keunggulan:* Sudah terkonfigurasi lengkap dengan TypeScript, Tailwind CSS, struktur folder `utils/supabase/`, dan route auth siap pakai.

#### Opsi B: Inisialisasi Standar Pakem Framework + Pemasangan Manual `@supabase/ssr`
Jika memulai dari scaffolding terstandarisasi Pakem Framework:
```bash
# 1. Scaffolding Next.js App Router
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm

# 2. Pemasangan Pustaka Resmi Supabase
pnpm add @supabase/supabase-js @supabase/ssr
```

---

### 2.3 Manajemen Database via Supabase CLI (Standar Pengujian Lokal)
Untuk memastikan pengembangan yang terisolasi dan tidak merusak database cloud produksi, Agent wajib memanfaatkan Supabase CLI untuk lingkungan lokal:

```bash
# 1. Inisialisasi konfigurasi Supabase di root proyek
npx supabase init

# 2. Menjalankan stack Supabase lokal (memerlukan Docker Desktop)
npx supabase start

# 3. Membuat file migrasi baru (mematuhi format resmi Supabase)
npx supabase migration new [nama_fitur]

# 4. Menerapkan migrasi ke database lokal
npx supabase migration up

# 5. Menghasilkan TypeScript types otomatis dari database lokal
npx supabase gen types typescript --local > src/types/supabase.ts
```

### 2.4 Template Variabel Lingkungan Baku (`.env.example`)
Agent wajib memisahkan antara kunci publik (aman diakses browser) dan kunci rahasia (*server-only*):

```bash
# ==============================================================================
# SUPABASE PUBLIC CREDENTIALS (Dapat diekspos ke browser / frontend)
# ==============================================================================
NEXT_PUBLIC_SUPABASE_URL="https://[project-id].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOi..."

# ==============================================================================
# SUPABASE SERVER-ONLY SECRET (DILARANG KERAS TEREKSPOS KE CLIENT BROWSER)
# Memiliki akses superadmin yang MEM-BYPASS seluruh Row Level Security (RLS).
# Hanya digunakan di Server Actions, Route Handlers, atau Backend Service terpercaya.
# ==============================================================================
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOi..."

# ==============================================================================
# NATIVE POSTGRESQL CONNECTION STRINGS (Untuk ORM Drizzle / Prisma / Laravel)
# Port 6543: Transaction Pooling (Supavisor) - Kritis untuk Serverless & SSR
# Port 5432: Session Direct Connection - Khusus untuk menjalankan Migrasi DDL
# ==============================================================================
DATABASE_URL="postgresql://postgres.[project-id]:[password]@[host]:6543/postgres?pgbouncer=true&sslmode=require"
DIRECT_URL="postgresql://postgres.[project-id]:[password]@[host]:5432/postgres?sslmode=require"
```

---

## 3. STANDAR DESAIN ROW LEVEL SECURITY / RLS (STAGE 2 & STAGE 5)

> ⚠️ **ATURAN MUTLAK KEAMANAN (MANDATORY RLS):**  
> Setiap kali sebuah tabel baru dibuat di Supabase, Agent **WAJIB** mengeksekusi perintah aktivasi RLS. Tabel tanpa RLS akan terbuka secara bebas untuk dibaca dan ditulis oleh siapa pun melalui API publik (`anon_key`).

### 3.1 Template Baku Pembuatan Tabel & Kebijakan RLS (PostgreSQL SQL)

```sql
-- 1. Pembuatan Tabel dengan Primary Key UUIDv7/UUIDv4
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(30) NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. AKTIVASI MUTLAK RLS (Dilarang dilewati)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 3. Indeks Kritis untuk Performa RLS (Mencegah Full Table Scan pada Policy)
CREATE INDEX idx_user_profiles_org_id ON user_profiles(organization_id);

-- ==============================================================================
-- 4. KEBIJAKAN (POLICIES)
-- ==============================================================================

-- A. Kebijakan Baca (SELECT): Pengguna hanya boleh membaca profil dalam organisasinya
CREATE POLICY "Users can read profiles in the same organization"
ON user_profiles
FOR SELECT
TO authenticated
USING (
    organization_id IN (
        SELECT up.organization_id 
        FROM user_profiles up 
        WHERE up.id = auth.uid()
    )
);

-- B. Kebijakan Ubah (UPDATE): Pengguna hanya boleh memperbarui profil miliknya sendiri
CREATE POLICY "Users can update own profile"
ON user_profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- C. Kebijakan Khusus Publik (Hanya jika tabel memang untuk konten publik, misal: artikel)
-- CREATE POLICY "Public read-only" ON articles FOR SELECT TO anon, authenticated USING (is_published = true);
```

### 3.2 Anti-Pattern & Aturan Optimasi Performa RLS
1. **Hindari Subquery Bersarang Berulang:** Subquery di dalam `USING (...)` dievaluasi untuk setiap baris. Selalu pastikan kolom yang dicek di subquery (`id`, `organization_id`) memiliki indeks B-Tree.
2. **Gunakan Helper Function dengan `SECURITY DEFINER` untuk Aturan Rumit:**
   Jika aturan otorisasi memeriksa role di banyak tabel, bungkus logika tersebut ke dalam fungsi PostgreSQL `SECURITY DEFINER` yang mengembalikan boolean agar query cacheable.

---

## 4. POLA INTEGRASI RESMI BERDASARKAN TECH STACK (STAGE 5)

### 4.1 Integrasi Next.js (App Router + Server Components)
Gunakan pustaka resmi `@supabase/ssr` (bukan pustaka auth usang) untuk memastikan manajemen sesi cookie aman dan sinkron antara Server Components, Server Actions, dan Client Components.

#### Struktur Setup Klien Next.js (`src/lib/supabase/`):
```text
src/lib/supabase/
├── client.ts       # Browser Client (untuk "use client" components)
├── server.ts       # Server Client (untuk Server Components, Server Actions & Route Handlers)
└── middleware.ts   # Middleware Helper (untuk auto-refresh token session JWT)
```

#### Pola Server Client Aman (`src/lib/supabase/server.ts`):
```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Ditangani secara aman jika dipanggil dari Server Component murni
          }
        },
      },
    }
  );
}
```

### 4.2 Integrasi Python (FastAPI / AI & RAG Pipeline)
Gunakan library `supabase` untuk operasi BaaS atau `asyncpg` / `SQLAlchemy` untuk data pipeline berkecepatan tinggi:

```python
import os
from supabase import create_client, Client

url: str = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
# Di backend API Python, gunakan SERVICE_ROLE_KEY hanya jika melakukan tugas background admin/cron
key: str = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

supabase: Client = create_client(url, key)

# Contoh Query Pencarian Vektor (RAG via pgvector):
def search_similar_documents(query_embedding: list[float], match_threshold=0.78, match_count=5):
    response = supabase.rpc(
        "match_documents",
        {
            "query_embedding": query_embedding,
            "match_threshold": match_threshold,
            "match_count": match_count
        }
    ).execute()
    return response.data
```

### 4.3 Integrasi Laravel (PHP)
Gunakan Supabase murni sebagai **Managed PostgreSQL Engine + Connection Pooler**. Hindari memaksakan Supabase Auth ke Laravel jika proyek sudah menggunakan arsitektur bawaan Laravel:

```php
// config/database.php
'pgsql' => [
    'driver' => 'pgsql',
    'url' => env('DATABASE_URL'),
    'host' => env('DB_HOST', 'aws-0-ap-southeast-1.pooler.supabase.com'),
    'port' => env('DB_PORT', '6543'), // Port Pooler Supavisor
    'database' => env('DB_DATABASE', 'postgres'),
    'username' => env('DB_USERNAME', 'postgres.[project-id]'),
    'password' => env('DB_PASSWORD'),
    'charset' => 'utf8',
    'prefix' => '',
    'prefix_indexes' => true,
    'search_path' => 'public',
    'sslmode' => 'require',
],
```

---

## 5. MITIGASI CELAH KEAMANAN & KEPATUHAN REGULASI

### 5.1 Mitigasi Kebocoran Kunci `service_role` (CWE-798 / CWE-200)
1. **Larangan Impor di Komponen Klien:** Dilarang menggunakan `SUPABASE_SERVICE_ROLE_KEY` pada file apa pun yang memiliki direktif `"use client"`.
2. **Audit Git & Environment:** Kunci rahasia wajib selalu dimasukkan ke `.gitignore` dan di-inject via platform hosting (Vercel, Railway, atau server lokal).

### 5.2 Kepatuhan UU No. 27/2022 (PDP) & BSSN SPBE No. 4/2021 (Data Residency)
1. **Lokasi Data Center (Data Residency):**
   - Cloud default Supabase di Asia Tenggara adalah AWS Singapura (`ap-southeast-1`).
   - Untuk sistem instansi pemerintah (SPBE) atau perbankan yang mewajibkan data fisik berada di Indonesia, gunakan opsi **Supabase Self-Hosted** yang dipasang di data center lokal Indonesia (misal: AWS Jakarta `ap-southeast-3`, Telkom Cloud, Biznet) menggunakan skrip Docker resmi.
2. **Penyimpanan Berkas Pribadi di Supabase Storage:**
   - Dilarang membuat Storage Bucket berstatus `Public` untuk dokumen pribadi (KTP, slip gaji, rekam medis).
   - Selalu buat bucket dengan status `Private` dan gunakan fitur **Signed URLs** dengan masa kedaluwarsa singkat (maksimal 60 detik) untuk mengunduh dokumen pribadi:
     ```typescript
     const { data } = await supabase.storage
       .from('private_documents')
       .createSignedUrl('path/to/ktp.pdf', 60); // Berlaku hanya 60 detik
     ```

---

## 6. INDIKATOR AUDIT SUPABASE DI STAGE 6 (QA & TESTING)

Saat mengeksekusi pengujian di **Stage 6 (QA & Testing)**, Agent wajib menjalankan checklist verifikasi berikut:

| Item Audit | Skenario Pengujian | Kriteria Lolos (Pass) |
|---|---|---|
| **Verifikasi Aktivasi RLS** | Query API publik (`anon_key`) ke seluruh tabel | Tidak ada satu pun tabel yang mengembalikan data tanpa policy yang sah. |
| **Pemisahan Antar Pengguna (*Tenant Isolation*)** | Pengguna A mencoba membaca data milik Pengguna B via SDK | Mengembalikan array kosong `[]` atau error `403 Forbidden`. |
| **Deteksi Kebocoran `service_role`** | Scan kode sumber untuk mendeteksi `SERVICE_ROLE` | 0 kemunculan pada file `src/app/**/page.tsx` atau komponen bertanda `"use client"`. |
| **Audit Bucket Storage Privasi** | Akses langsung URL berkas tanpa signed URL | Mengembalikan HTTP 400/403 (akses ditolak). |
| **Sinkronisasi Tipe Data** | `npx supabase gen types typescript --local` | 0 error TypeScript saat types di-generate ulang. |

---

## 7. HUBUNGAN DENGAN PANDUAN POSTGRESQL
Panduan ini merupakan suplemen langsung dari [`KB/tech-stacks/postgresql.md`](./postgresql.md). Seluruh aturan konvensi tipe data (UUID, `TIMESTAMPTZ` UTC, `NUMERIC` untuk uang), normalisasi relasional 3NF, dan indeks foreign key pada dokumen PostgreSQL tetap berlaku mutlak di Supabase.

