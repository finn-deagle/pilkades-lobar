# Rencana Deployment & Checklist Go-Live (`DEPLOYMENT_PLAN.md`)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Rilis:** `v1.0.0`  
**Platform Target:** Vercel (Region `sin1` — Singapura) & Supabase Cloud (`ap-southeast-1`)  
**Standar Acuan:** ISO/IEC 12207 & `AGENTS.md` Section 7  
**Terakhir Diperbarui:** 2026-12-04

---

## 1. TOPOLOGI PRODUKSI

- **Frontend & Serverless API Routes:** Vercel Next.js `16.4.6` App Router pada region **`sin1`** (`vercel.json` mengatur `maxDuration: 60s`, dioptimalkan untuk **Vercel Hobby Plan** + **Supabase Free Plan** dengan cache publik `s-maxage=30` dan nol *egress* gambar C1 di halaman publik).
- **Database, Auth, Storage & Realtime:** Supabase Cloud PostgreSQL 16 (`ap-southeast-1`), Connection Pooler Supavisor (`port 6543`, `?pgbouncer=true&sslmode=require`), Private Storage Bucket `c1-evidences`, serta Supabase Realtime Publication pada `public.tps_submissions`.
- **Keamanan Transport & Header HTTP:** HTTPS/HSTS *enforced*, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy: camera=(self), microphone=(), geolocation=()`.

---

## 2. VARIABEL LINGKUNGAN PRODUKSI (ENVIRONMENT VARIABLES)

Daftarkan seluruh variabel berikut melalui **Vercel Dashboard → Project Settings → Environment Variables** *(Production & Preview)* — **dilarang keras** meng-commit `.env.local` atau nilai secret ke Git:

| Nama Variabel | Sifat | Kegunaan & Catatan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Publik | URL proyek Supabase (`https://<project-id>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publik | Kunci anonim Supabase untuk Auth client & Realtime subscription |
| `SUPABASE_SERVICE_ROLE_KEY` | **Rahasia Server** | Akses admin/server untuk bypass RLS terkontrol di Route Handler API |
| `OPERATOR_SESSION_SECRET` | **Rahasia Server** | String acak minimal 32 karakter untuk signing JWT cookie `pilkades_op_session` |
| `DATABASE_URL` | *Opsional* | URI PostgreSQL lewat Supavisor Pooler port `6543` (hanya jika menjalankan CLI `psql`/`pg_dump`) |
| `DIRECT_URL` | *Opsional* | URI koneksi langsung port `5432` (hanya untuk migrasi DDL CLI manual) |

---

## 3. LANGKAH-LANGKAH DEPLOYMENT KE VERCEL

Anda dapat men-deploy aplikasi **Pilkades Lobar** ke Vercel menggunakan **Cara 1 (Dashboard GitHub — direkomendasikan)** agar setiap *push* ke branch `main` otomatis ter-deploy, atau **Cara 2 (Vercel CLI)** langsung dari terminal.

### Cara 1 — Via Vercel Dashboard + GitHub (Direkomendasikan)

1. **Commit & Push ke GitHub:**
   - Buka **GitHub Desktop**, pastikan seluruh perubahan `v1.0.0` sudah di-commit ke branch `main`, lalu tekan **Push origin**.
   - Pastikan `.env.local` dan `exports/` tidak ikut ter-push ke repositori.
2. **Buat Proyek Baru di Vercel:**
   - Buka [https://vercel.com/new](https://vercel.com/new) dan login menggunakan akun GitHub Anda.
   - Klik **Import** pada repositori `pilkades-lobar`.
3. **Verifikasi Pengaturan Build (*Configure Project*):**
   - **Framework Preset:** `Next.js` (otomatis terdeteksi).
   - **Root Directory:** `./` *(biarkan default)*.
   - **Install Command / Build Command:** otomatis memakai `pnpm install` dan `pnpm build` *(Next.js + Turbopack; `vercel.json` otomatis mengatur region fungsi serverless ke **`sin1` Singapura**)*.
4. **Masukkan Environment Variables (4 Variabel Wajib):**
   Buka dropdown **Environment Variables**, lalu tambahkan satu per satu nilai dari `.env.local` Anda untuk **Production** & **Preview**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPERATOR_SESSION_SECRET` *(minimal 32 karakter acak)*
   *(Catatan: `DATABASE_URL` dan `DIRECT_URL` bersifat opsional dan tidak wajib diisi di Vercel karena aplikasi memakai Supabase SDK HTTPS).*
5. **Jalankan Deploy:**
   - Klik tombol **Deploy** dan tunggu proses build Next.js hingga muncul status **Ready** serta URL produksi (misal `https://pilkades-lobar.vercel.app`).
6. **Hubungkan Custom Domain (Opsional):**
   - Buka **Vercel Project → Settings → Domains**, tambahkan domain resmi (misal `pilkades.lombokbaratkab.go.id`), lalu arahkan DNS `CNAME` / `A` record sesuai instruksi Vercel hingga SSL aktif.

---

### Cara 2 — Via Vercel CLI (Dari Terminal Lokal)

Jika ingin men-deploy langsung dari PowerShell di folder proyek:

```powershell
# 1. Login ke akun Vercel
pnpm dlx vercel login

# 2. Tautkan folder lokal dengan proyek Vercel (ikuti wizard interaktif)
pnpm dlx vercel link

# 3. Tambahkan 4 Environment Variables wajib ke environment Production
pnpm dlx vercel env add NEXT_PUBLIC_SUPABASE_URL production
pnpm dlx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
pnpm dlx vercel env add SUPABASE_SERVICE_ROLE_KEY production
pnpm dlx vercel env add OPERATOR_SESSION_SECRET production

# 4. Deploy build preview terlebih dahulu untuk cek awal (opsional)
pnpm dlx vercel

# 5. Deploy langsung ke Production
pnpm dlx vercel --prod
```

---

### Langkah Wajib Setelah URL Produksi Vercel Aktif

1. **Daftarkan URL Produksi di Supabase Auth:**
   - Buka **Supabase Dashboard → Authentication → URL Configuration**.
   - Isi **Site URL** dengan domain produksi Anda (contoh: `https://pilkades-lobar.vercel.app`).
   - Pada **Redirect URLs**, tambahkan:
     - `https://pilkades-lobar.vercel.app/**`
     - *(Jika memakai custom domain resmi, tambahkan juga `https://domain-anda/**`.)*
2. **Perhatikan Pembagian Magic Link Operator:**
   - Saat Admin membuka `/admin/operators` di domain produksi (`https://domain-anda/admin/operators`), tombol **Salin Link** dan **Salin Pesan WA** otomatis memakai domain produksi tersebut.
   - Jika menggunakan file ekspor CLI `exports/operator-tps-credentials.csv` (kolom `magic_link_path` berisi `/operator/login?token=...`), gabungkan di depan dengan URL produksi Anda: `https://domain-anda/operator/login?token=...`.

---

## 4. CHECKLIST PRA-PELUNCURAN & PERSIAPAN HARI-H

### Tahap A — Infrastruktur Database & Storage (Supabase)
- [ ] Seluruh migrasi SQL di `supabase/migrations/` telah diterapkan berurutan:
  1. `20261203000001_initial_schema.sql`
  2. `20261203000002_increase_max_tps_to_20.sql`
  3. `20261203000003_operator_per_tps.sql`
- [ ] *Row Level Security (RLS)* aktif (`ENABLED`) pada seluruh **9 tabel** (`districts`, `villages`, `candidates`, `admin_profiles`, `system_settings`, `operators`, `tps_submissions`, `tps_vote_entries`, `audit_logs`).
- [ ] Private Storage Bucket **`c1-evidences`** aktif dengan `public = false`, batas ukuran `5 MB`, dan hanya menerima `image/jpeg`, `image/png`, `image/webp`.
- [ ] Tabel `public.tps_submissions` masuk ke publication `supabase_realtime`.

### Tahap B — Pembersihan Data Simulasi & Verifikasi Master Data (H-1)
> 🚫 **WARNING:** Jalankan pembersihan transaksi simulasi **sebelum** hari-H dimulai agar suara dummy QA/presentasi tidak tercampur dengan suara pemilu asli.

1. Cek status data transaksi saat ini secara aman (*dry-run*):
   ```powershell
   pnpm qa:reset-transactions
   ```
2. Hapus transaksi & file uji simulasi (`tps_submissions`, `tps_vote_entries`, `c1-evidences`) tanpa menghapus data master:
   ```powershell
   pnpm qa:reset-transactions -- --confirm
   ```
3. Pastikan Master Data utuh di `/admin/master` dan `/admin/operators`:
   - `10` Kecamatan, `77` Desa (`706` total TPS, batas 1–20 TPS/desa), `300` Calon aktif, `706+` akun Operator TPS, dan minimal 1 akun Admin aktif di `admin_profiles`.
4. Ekspor / distribusikan kredensial Operator per TPS dari `/admin/operators` (atau `exports/operator-tps-credentials.csv` secara privat ke masing-masing operator).

### Tahap C — Konfigurasi Hari-H di `/admin/settings`
- [ ] Login ke `/admin/login` lalu buka `/admin/settings`.
- [ ] Atur **Tanggal Pelaksanaan (WITA)** sesuai hari pemungutan suara (`YYYY-MM-DD`).
- [ ] Pilih **Mode Akses Operator** sesuai arahan pimpinan (`PIN`, `PASSWORD`, `MAGIC_LINK`, atau `ALL`).
- [ ] Pastikan status **Tutup Pelaksanaan Manual** dalam keadaan **Tidak Aktif (`false`)** agar jendela input terbuka saat tanggal WITA cocok.

---

## 5. SMOKE TEST PASCA-DEPLOY PRODUKSI

Setelah domain produksi Vercel aktif, verifikasi minimal 5 hal berikut:
1. **Beranda Publik (`/`):** Memuat ringkasan 77 desa / 706 TPS tanpa error jaringan dan menampilkan status jadwal WITA yang benar.
2. **Portal Operator (`/operator/login`):** Menampilkan tab sesuai `operator_auth_mode`; coba login menggunakan akun demo/uji atau Magic Link (pastikan tidak ada error 500).
3. **Dasbor Admin (`/admin/login` $\to$ `/admin`):** Indikator **`Live (Realtime + 15d)`** berwarna hijau dan Filter Wilayah Kecamatan memuat 10 kecamatan.
4. **Keamanan Bucket & Header:** Buka DevTools → Network pada salah satu response halaman, pastikan header `X-Content-Type-Options: nosniff` dan `X-Frame-Options: DENY` aktif.
5. **Pengujian Build Lokal Sebelum Push:**
   ```powershell
   pnpm typecheck
   pnpm lint
   pnpm build
   pnpm audit --prod
   ```

---

## 6. RENCANA ROLLBACK CEPAT

- **Rollback Aplikasi (Vercel):** Jika rilis baru mengalami bug pasca-deploy, buka **Vercel Dashboard → Deployments → pilih deployment stabil sebelumnya → klik *Instant Rollback*** (pemulihan $< 1$ menit).
- **Rollback Database (Supabase):** Jika terjadi anomali skema atau penghapusan tidak disengaja, aktifkan mode **Tutup Pelaksanaan** di `/admin/settings` untuk menghentikan penulisan operator, lalu pulihkan snapshot dari **Supabase Dashboard → Database → Backups**.
