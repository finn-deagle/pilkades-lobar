# Knowledge Base: Standar Pengembangan, Integrasi Agent & Audit Next.js
**Teknologi:** Next.js (App Router + TypeScript)  
**Tujuan:** Panduan operasional baku inisialisasi di **Stage 4 (Setup)**, integrasi resmi AI coding agent, konvensi koding aman di **Stage 5 (Development)**, mitigasi celah keamanan (Anti-Defacement/Webshell/Judi Online), serta indikator audit baku di **Stage 6 (QA & Testing)**.

---

## 1. PANDUAN MEMULAI & INSTALASI STANDAR (STAGE 4 SETUP)

### 1.1 Prasyarat Sistem
- **Runtime:** Node.js v20.x LTS atau lebih baru.
- **Package Manager:** `pnpm` (sangat direkomendasikan untuk kecepatan & integritas dependensi) atau `npm`.

### 1.2 Perintah Resmi Inisialisasi Proyek (Scaffolding Command)
Saat mengeksekusi inisialisasi di root proyek, Agent wajib menggunakan perintah terstandarisasi berikut:

```bash
# Inisialisasi Next.js modern dengan opsi standar baku:
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm
```

*Penjelasan Parameter Baku:*
- `--typescript` : Type-safety mutlak sejak hari pertama untuk mencegah runtime bugs.
- `--tailwind` : Utility-first CSS untuk efisiensi styling dan desain UI ergonomis.
- `--eslint` : Aturan linter resmi `eslint-config-next` untuk mencegah pola anti-pattern React.
- `--app` : Arsitektur App Router resmi (bukan Pages Router usang).
- `--src-dir` : Memusatkan seluruh kode sumber aplikasi di dalam folder `src/`.
- `--import-alias "@/*"` : Memudahkan pemanggilan modul absolut dari root `src/`.

---

### 1.3 PROTOKOL WAJIB INTEGRASI AI CODING AGENT & DOKUMENTASI RESMI (WAJIB SEBELUM KODING)

> ⚠️ **ATURAN MUTLAK AGENT (MANDATORY AGENT INTEGRATION):**  
> Setelah perintah `create-next-app` selesai, **Agent DILARANG LANGSUNG MENULIS KODE FITUR**. Agent wajib menyelesaikan 4 langkah integrasi coding agent berikut terlebih dahulu:

#### Langkah 1: Sinkronisasi Aturan Dokumentasi Lokal di `AGENTS.md`
Agent wajib menambahkan blok aturan dokumentasi versi lokal Next.js ke file `AGENTS.md` di root proyek:
```markdown
### Next.js Agent Guidelines (Version-Matched Documentation)
- Sebelum menulis atau memodifikasi fitur Next.js di Stage 5, Agent WAJIB membaca file dokumentasi resmi versi lokal di:
  `node_modules/next/dist/docs/`
- Jika halaman dokumentasi offline tidak ditemukan, gunakan referensi online resmi via `https://nextjs.org/docs/llms.txt`.
- Jangan pernah mengasumsikan API Next.js dari memori masa lalu jika dokumentasi lokal menyediakannya.
```

#### Langkah 2: Pemasangan Skill Resmi Next.js Dev-Loop
Agent wajib memasang skill alur verifikasi resmi Next.js melalui terminal proyek:
```bash
npx skills add vercel/next.js --skill next-dev-loop
```
*Fungsi:* Memberi Agent kemampuan untuk secara otomatis menguji build, mendeteksi kesalahan kompilasi, dan memvalidasi rute setiap kali ada perubahan kode.

#### Langkah 3: Konfigurasi `next.config.ts` untuk AI Agent Support & Log Forwarding
Buka file `next.config.ts` dan pastikan konfigurasi logging dev-server aktif agar seluruh log browser (*hydration error*, *runtime error*) langsung diteruskan ke terminal dev:
```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  // Mencegah header sensitif terekspos (X-Powered-By: Next.js)
  poweredByHeader: false,
};

export default nextConfig;
```

#### Langkah 4: Aktivasi Observabilitas MCP (Model Context Protocol)
Pada Next.js 16+, dev server mengekspos endpoint MCP di `/_next/mcp`. Jika user mengaktifkan Vercel Plugin di Antigravity, Agent dapat terhubung langsung ke runtime aplikasi untuk memeriksa rute aktif dan status error secara langsung.

---

### 1.4 Paket Inti Tambahan yang Direkomendasikan
Setelah inisialisasi dasar dan integrasi agent selesai, pasang pustaka pendukung standar industri:

```bash
# Validasi Skema & Sanitasi Input (Wajib untuk Server Actions & Form)
pnpm add zod

# Ikon UI Modern (Ringan & Kompatibel Server Components)
pnpm add lucide-react

# Utilitas Penggabungan Class Tailwind
pnpm add clsx tailwind-merge
```

### 1.5 Standar Struktur Folder `src/` pada Next.js
```text
src/
├── app/                  # App Router (Routing, Layouts, Server Actions)
│   ├── (auth)/           # Route group untuk autentikasi (login, register)
│   ├── (dashboard)/      # Route group untuk aplikasi utama / halaman terproteksi
│   ├── api/              # Route Handlers (RESTful endpoints jika diperlukan)
│   ├── layout.tsx        # Root layout (HTML, Font, Theme Provider)
│   ├── page.tsx          # Landing page / Halaman beranda
│   ├── globals.css       # Konfigurasi Tailwind & CSS variables
│   └── error.tsx         # Error boundary UI
│
├── components/           # Reusable UI Components
│   ├── ui/               # Komponen primitif (Button, Input, Card, Modal, dll.)
│   └── shared/           # Komponen bisnis gabungan (Navbar, Sidebar, DataTable)
│
├── lib/                  # Utilitas eksternal & koneksi database
│   ├── db.ts             # Inisialisasi klien database (Prisma / Drizzle / SQLite / dll.)
│   └── utils.ts          # Helper penggabungan class CSS (cn function)
│
├── shared/               # Logika bersama & Kamus Pengembangan (Stage 3)
│   ├── utils/            # formatters, validators, notify helpers
│   └── types/            # Tipe data global / DTO TypeScript
```

---

## 2. STANDAR PENGKODEAN AMAN & MITIGASI CELAH KEAMANAN (STAGE 5)
*(Mencegah Celah Peretasan, Webshell, SEO Spam, dan Injeksi Judi Online)*

> 🛡️ **PELAJARAN PENTING & PRINSIP ANTI-PERETASAN:**  
> Kasus peretasan aplikasi web yang disisipi link judi online / defacement biasanya terjadi melalui 3 pintu masuk:
> 1. **Celah Arbitrary File Upload:** Penyerang mengunggah file script/webshell ke folder publik server yang bisa dieksekusi langsung via browser.
> 2. **Broken Access Control & Insecure Direct Object Reference (IDOR):** Penyerang mem-bypass endpoint admin atau memanipulasi parameter URL untuk mengubah konten database tanpa login.
> 3. **SQL Injection / Mass Assignment:** Penyerang menyuntikkan script atau link berbahaya ke kolom konten artikel/produk di database melalui input form yang tidak disanitasi.

Berikut aturan wajib Next.js untuk menutup seluruh celah tersebut secara permanen:

### 2.1 Proteksi File Upload (Anti-Webshell & Anti-Backdoor)
1. **Dilarang Keras Menyimpan File Upload di Folder `public/` Lokal:**  
   Di Next.js, folder `public/` hanya untuk aset statis aplikasi (logo, favicon). **Jangan pernah** menyimpan berkas yang diunggah oleh pengguna ke folder lokal server.
2. **Gunakan Penyimpanan Cloud / Object Storage Terisolasi:**  
   Gunakan layanan seperti Cloudflare R2, AWS S3, atau Supabase Storage dengan URL bertanda tangan (*Signed URLs / Presigned URLs*).
3. **Verifikasi Magic Bytes & Ekstensi:**  
   Jangan hanya percaya pada ekstensi file (`.jpg`, `.png`). Validasi *MIME Type* dan *Magic Bytes* di sisi server menggunakan pustaka verifikasi file. Larang keras file berekstensi `.php`, `.phtml`, `.html`, `.js`, `.sh`, `.exe`.

### 2.2 Server Component by Default (Pencegahan Kebocoran Logika & Kunci Rahasia)
1. Seluruh komponen di dalam folder `src/app/` secara default adalah **React Server Components (RSC)**.
2. Kode database, secret key API, dan logika rahasia hanya dieksekusi di server dan **tidak pernah dikirim ke browser klien**.
3. Directive `'use client'` **HANYA** boleh diletakkan di komponen daun (*leaf components*) yang membutuhkan event handler (`onClick`, `onChange`) atau state (`useState`).

### 2.3 Pola Baku Server Actions (Mutasi Data Aman dengan Zod)
Setiap Server Action wajib mematuhi pola:
1. Diletakkan di file terpisah bertanda `'use server'`.
2. Validasi seluruh argumen masukan menggunakan skema **Zod `strict()`** (menolak properti tambahan yang tidak diizinkan / anti mass-assignment).
3. Verifikasi autentikasi dan otorisasi sesi pengguna sebelum menyentuh database.
4. Gunakan parameterized queries / ORM (Prisma/Drizzle) untuk menjamin kekebalan dari SQL Injection.

```typescript
// Contoh Pola Server Action Baku:
'use server'

import { z } from 'zod';
import { revalidatePath } from 'next/cache';

// Skema Zod ketat (mencegah field injection)
const CreatePostSchema = z.object({
  title: z.string().min(5, 'Judul minimal 5 karakter').max(100),
  content: z.string().min(10, 'Konten minimal 10 karakter'),
}).strict();

export async function createPostAction(formData: unknown) {
  // 1. Validasi Input di Sisi Server (Fail-Closed)
  const parsed = CreatePostSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  // 2. Verifikasi Autentikasi & Hak Akses Sesi Pengguna
  // const session = await getAuthenticatedUser();
  // if (!session || session.role !== 'Admin') {
  //   return { success: false, error: 'Akses ditolak: Hanya Admin yang diizinkan' };
  // }

  // 3. Mutasi Database Aman via ORM Parameterized
  // await db.post.create({ data: { ...parsed.data, authorId: session.userId } });

  // 4. Invalidate Cache
  revalidatePath('/dashboard/posts');
  return { success: true, message: 'Konten berhasil disimpan' };
}
```

### 2.4 Header Keamanan HTTP Baku (Anti-Defacement & Anti-Clickjacking)
Di file `next.config.ts`, tambahkan konfigurasi *Security Headers* baku:
```typescript
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' }, // Mencegah iframe hijacking / clickjacking
  { key: 'X-Content-Type-Options', value: 'nosniff' }, // Mencegah MIME sniffing webshell
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
];
```

---

## 3. INDIKATOR AUDIT KUALITAS & KEAMANAN (STAGE 6 QA)

Pada Stage 6, Agent wajib menjalankan rangkaian audit terminal sebelum merekomendasikan rilis (*GO / NO-GO*):

### 3.1 Audit Type Safety (Ketat & Bebas Bocor)
- **Perintah Terminal:** `npx tsc --noEmit`
- **Kriteria Lolos:** Exit code 0 (tanpa error tipe).
- **Aturan:** Dilarang menggunakan tipe `any` tanpa jastifikasi tertulis.

### 3.2 Audit Kualitas Kode & Konvensi Next.js
- **Perintah Terminal:** `npm run lint` / `pnpm lint`
- **Kriteria Lolos:** 0 error dan 0 warning.

### 3.3 Audit Keamanan Data & Anti-Injection Checklist
1. **Verifikasi Server Actions:** Seluruh endpoint mutasi memiliki verifikasi sesi dan validasi skema Zod.
2. **Pencegahan Data Leakage:** Properti yang dikirim ke Client Component tidak memuat data sensitif (hash password, secret token).
3. **Pencegahan XSS / Injection:** Dilarang menggunakan `dangerouslySetInnerHTML` tanpa sanitasi pustaka seperti DOMPurify. Tidak ada query SQL yang menggunakan penggabungan string mentah.
4. **Audit Dependensi Berkala:** Jalankan `pnpm audit` atau `npm audit` untuk memastikan tidak ada pustaka pihak ketiga yang memiliki celah CVE kritis.
