# Rencana Deployment & Checklist Go-Live (`DEPLOYMENT_PLAN.md`)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Rilis:** `v1.0.0`  
**Platform Target:** Vercel (Region `sin1` — Singapura) & Supabase Cloud (`ap-southeast-1`)  
**Standar Acuan:** ISO/IEC 12207 & `AGENTS.md` Section 7  
**Terakhir Diperbarui:** 2026-12-06

---

## 1. TOPOLOGI PRODUKSI

- **Frontend & Serverless API Routes:** Vercel Next.js `16.4.6` App Router pada region **`sin1`** (`vercel.json` mengatur `maxDuration: 60s`, dioptimalkan untuk **Vercel Hobby Plan** + **Supabase Free Plan** dengan cache publik `s-maxage=30` dan nol *egress* gambar C1 di halaman publik).
- **Database, Auth, Storage & Realtime:** Supabase Cloud PostgreSQL 16 (`ap-southeast-1`), Connection Pooler Supavisor (`port 6543`, `?pgbouncer=true&sslmode=require`), Private Storage Bucket `c1-evidences`, serta Supabase Realtime Publication pada `public.tps_submissions`.
- **Keamanan Transport, Aplikasi & Jaringan:** HTTPS/HSTS *enforced*, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`, **1 sesi aktif tunggal Operator (`active_session_id`)**, **Auto-Lock Spam 2 tingkat** pada endpoint tulis Operator, serta **Vercel Firewall** (Always-on DDoS Mitigation, WAF Rate Limiting, & *Attack Challenge Mode*).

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
- [ ] Seluruh migrasi SQL di `supabase/migrations/` telah diterapkan berurutan di **Supabase SQL Editor**:
  1. `20261203000001_initial_schema.sql`
  2. `20261203000002_increase_max_tps_to_20.sql`
  3. `20261203000003_operator_per_tps.sql`
  4. `20261206000001_provisional_votes_unverified_only.sql` *(status `Sementara` khusus `DRAFT + MENUNGGU_VERIFIKASI`)*
  5. `20261206000002_election_start_time.sql` *(jam mulai penghitungan suara WITA, default `14:00`)*
  6. `20261206000003_operator_single_session.sql` *(pembatasan 1 sesi aktif tunggal & peringatan login ganda)*
  7. `20261206000004_operator_spam_autolock.sql` *(Auto-Lock Spam Operator & indeks komposit `audit_logs`)*
  8. `20261208000001_public_toggle_and_leader_link.sql` *(toggle `is_public_recap_enabled` & hash Magic Link Portal Pimpinan)*
  9. `20261210000001_operator_multi_villages.sql` *(dukungan penugasan Operator OPD ke beberapa desa `assigned_village_ids`)*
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
- [ ] Atur **Tanggal Pelaksanaan (WITA)** sesuai hari pemungutan suara (`YYYY-MM-DD`) dan **Jam Mulai Penghitungan Suara (WITA)** (default **`14:00` WITA** / jam 2 siang).
- [ ] Pilih **Mode Akses Operator** (direkomendasikan **`MAGIC_LINK`** agar bebas tebak kode TPS dan terlindungi pembatasan 1 sesi aktif tunggal).
- [ ] Saat membagikan Magic Link ke 706 Operator via WhatsApp, sertakan instruksi singkat: *"Buka link sekali di Chrome/Safari dan jangan diteruskan ke orang lain."*
- [ ] Pastikan status **Tutup Pelaksanaan Manual** dalam keadaan **Tidak Aktif (`false`)** agar jendela input terbuka saat tanggal & jam WITA tercapai.
- [ ] Atur **Visibilitas Rekapitulasi Publik** di `/admin/settings` (`Tutup Halaman Publik Sementara` bila ingin menyembunyikan `/` dan `/desa/[id]` selama pemilihan berlangsung).
- [ ] Terbitkan **Link Khusus Portal Pimpinan** di `/admin/settings` (`POST /api/v1/admin/settings/leader-link`) dan bagikan tautan `/pimpinan/login?token=...` kepada pimpinan terkait.

### Tahap D — Konfigurasi Vercel Firewall (Proteksi *Traffic Boom* di Level Jaringan — Hobby Plan)
> Konfigurasi dilakukan langsung di **Vercel Dashboard → Project → Firewall** tanpa perlu redeploy kode.

- [ ] **Pasang 1 Rule Rate Limiting (Jatah Gratis Hobby Plan) pada Login Operator:**
  1. Buka **Firewall → Configure → + New Rule**, beri nama `rate-limit-operator-login`.
  2. Blok **If:** `Request Path` → `Equals` → `/api/v1/auth/operator/login` *(opsional klik `AND` untuk menambah `Request Method Equals POST`, namun tidak wajib karena endpoint ini hanya melayani `POST`)*.
  3. Blok **Rate Limit:**
     - Strategy: **`Fixed Window`**
     - Durasi: **`60`** **`seconds`**
     - Batas: ubah dari `100` menjadi **`25`** atau **`30`** **`requests`**
     - **Rate Limit By (Keys):** klik dropdown `1 Keys: IP Address`, lalu centang **keduanya**: **`IP Address`** dan **`JA4 Digest`** *(menjadi kombinasi `2 Keys` agar HP Operator di desa yang berbagi 1 IP tower seluler/CGNAT tetap dibedakan per perangkat)*.
  4. Blok **Then:** biarkan **`Too Many Requests (429)`**.
  5. Simpan rule, lalu klik **Review Changes** → **Publish**.
- [ ] **Siapkan *Attack Challenge Mode* (Saklar Darurat Gratis Hobby):**
  - Biarkan **OFF** saat kondisi normal agar Operator dan masyarakat tidak terhambat.
  - Aktifkan menjadi **ON** seketika dari menu **Firewall** apabila grafik **Monitoring / Usage** menunjukkan serangan bot / *traffic boom* mendadak (trafik yang ditolak challenge tidak memakan kuota Hobby plan).
- [ ] **Blokir IP Penyerang (Opsional, maks 10 IP di Hobby):** Jika Audit Logs atau Vercel Logs menunjukkan IP tertentu melakukan spam/login ganda berulang, tambahkan ke IP Blocks (**Deny 403**) lalu **Publish**.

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
