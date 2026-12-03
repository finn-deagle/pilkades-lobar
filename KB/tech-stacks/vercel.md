# Knowledge Base: Standar Deployment, Integrasi Agent & Operasional Vercel
**Teknologi:** Vercel Platform & Next.js Deployment  
**Referensi Resmi:** [Vercel Documentation (vercel.com/docs)](https://vercel.com/docs)  
**Tujuan:** Panduan operasional baku konfigurasi deployment di **Stage 4 (Setup)**, pengujian rilis sementara (*Preview Deployments*) di **Stage 6 (QA & Testing)**, prosedur rilis produksi & rollback di **Stage 7 (Release & Operations)**, pengerasan keamanan (Security Headers, WAF, Proteksi Staging), serta integrasi AI Agent via Vercel MCP Server.

---

## 1. IKHTISAR PLATFORM & PERAN DALAM SIKLUS SDLC

Vercel adalah platform cloud terkelola (*Managed Serverless & Edge Platform*) yang dirancang khusus sebagai runtime utama Next.js. Dalam tata kelola **Pakem Framework**, Vercel memegang peranan krusial pada 3 tahapan utama:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   ALUR DEPLOYMENT PAKEM FRAMEWORK                      │
├─────────────────────┬──────────────────────────┬───────────────────────┤
│   STAGE 4: SETUP    │      STAGE 6: QA         │    STAGE 7: RELEASE   │
│ Inisialisasi Proyek │    Preview Deployments   │   Production Deploy   │
│ & Integrasi Tooling │  (Per Pull Request/Branch)│  (Branch: 'main')     │
│  - Vercel CLI link  │  - Uji Akseptasi User    │  - Tagging SemVer     │
│  - MCP Server Setup │  - Deployment Protection │  - Audit Observability│
│  - Env Sync Supabase│  - 0 Build Error Check   │  - Prosedur Rollback  │
└─────────────────────┴──────────────────────────┴───────────────────────┘
```

---

## 2. PROTOKOL WAJIB INTEGRASI AI CODING AGENT (STAGE 4 SETUP)

> ⚠️ **ATURAN MUTLAK AGENT (MANDATORY AGENT INTEGRATION):**  
> Mengacu pada dokumentasi resmi [Vercel AI Tools](https://vercel.com/docs), Agent wajib mengonfigurasi integrasi resmi berikut pada proyek Next.js yang akan dideploy ke Vercel:

### 2.1 Pemasangan Plugin Vercel untuk AI Coding Agent
Agent wajib memasang plugin resmi Vercel yang membekali coding agent dengan pengetahuan konteks arsitektur serverless, skill verifikasi build, dan command Vercel:
```bash
# Otomatis mendeteksi dan mengonfigurasi AI Coding Agent:
npx plugins add vercel/vercel-plugin --scope project
```

### 2.2 Integrasi Vercel Official Remote MCP Server (`mcp.vercel.com`)
Vercel menyediakan Model Context Protocol (MCP) server terkelola yang memungkinkan AI Agent menginspeksi status build secara *real-time*, membaca log runtime serverless, memeriksa performa *Web Analytics*, dan memvalidasi konfigurasi proyek:
```bash
# Menambahkan Vercel MCP Server secara global:
npx -y add-mcp https://mcp.vercel.com -g

# Atau mengikatkan akses MCP langsung ke project yang aktif via CLI:
vercel mcp --project
```

### 2.3 Aturan Koding AI Agent untuk Lingkungan Vercel di `AGENTS.md`
Agent wajib menambahkan blok aturan operasional Vercel ke file `AGENTS.md`:
```markdown
### Vercel Deployment & Runtime Guidelines
1. **Serverless Function Duration:** Seluruh Server Actions dan API Route Handlers wajib selesai dalam batas waktu yang ditentukan (`maxDuration`). Hindari long-running background tasks di dalam request loop.
2. **Stateless Runtime:** Serverless Functions bersifat ephemeral/stateless. DILARANG menyimpan state penting di memori lokal atau filesystem (`/tmp` hanya untuk file sementara).
3. **Database Connection:** Wajib menggunakan Connection Pooler (Port 6543 Supavisor pada Supabase) untuk mencegah connection exhaustion akibat concurrency serverless.
4. **Environment Variables:** Rahasia produksi (Production Secrets) DILARANG dicommit ke git dan wajib dikonfigurasi melalui Vercel Dashboard atau CLI `vercel env add`.
```

---

## 3. KONFIGURASI STANDAR BAKU: `vercel.json`

Setiap proyek Next.js yang dideploy ke Vercel wajib menyertakan file `vercel.json` di root repository untuk mengunci region komputasi, batas timeout fungsi, dan header keamanan (*Security Headers*):

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "cleanUrls": true,
  "regions": ["sin1"],
  "functions": {
    "src/app/api/**/*.ts": {
      "memory": 1024,
      "maxDuration": 60
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        },
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=63072000; includeSubDomains; preload"
        }
      ]
    }
  ]
}
```

*Penjelasan Parameter Kritis:*
- `"regions": ["sin1"]` : Memaksa Serverless Functions berjalan di node **Singapura (sin1)**. Ini memberikan latency paling rendah (< 25 ms) bagi pengguna di Indonesia.
- `"maxDuration": 60` : Memberikan batas toleransi eksekusi Server Actions hingga 60 detik (pada paket Pro) untuk query analitik atau upload dokumen.
- `headers` : Mengimplementasikan benteng pertahanan web berbasis **OWASP Top 10** dan kepatuhan **BSSN SPBE No. 4/2021**.

---

## 4. TATA KELOLA ENVIRONMENT VARIABLES (STAGE 4 & 7)

Vercel membagi lingkungan variabel menjadi 3 tingkatan terisolasi:
1. **Production:** Diterapkan saat commit masuk ke branch utama (`main`). Terhubung ke database Supabase Production.
2. **Preview:** Diterapkan pada setiap Pull Request / branch fitur. Terhubung ke database staging / branch terpisah.
3. **Development:** Digunakan di komputer lokal saat menjalankan `vercel dev` atau `pnpm dev`.

### 4.1 Perintah CLI Sinkronisasi Environment
```bash
# Menautkan repository lokal ke Vercel Project
vercel link

# Mengunduh variabel lingkungan development ke .env.local secara aman:
vercel env pull .env.local

# Menambahkan variabel rahasia baru langsung ke Vercel tanpa membuka browser:
vercel env add SUPABASE_SERVICE_ROLE_KEY production
```

### 4.2 Integrasi Otomatis Supabase di Vercel Marketplace
Jika proyek menggunakan Supabase Cloud:
1. Buka Vercel Dashboard -> Tab **Integrations** -> Tambahkan **Supabase**.
2. Hubungkan proyek Vercel dengan proyek Supabase.
3. Vercel akan otomatis menyuntikkan dan menyinkronkan:
   - `POSTGRES_URL` / `DATABASE_URL` (Connection string ber-pooler Supavisor)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 5. ALUR KERJA PREVIEW DEPLOYMENTS DI STAGE 6 (QA & TESTING)

Pada **Stage 6 (QA & Testing)**, Agent dan tim penguji tidak boleh langsung menguji di lingkungan produksi:

1. **Pembuatan Preview URL Otomatis:**
   - Setiap kali branch fitur atau Pull Request dibuat di Git (GitHub/GitLab), Vercel secara otomatis membangun aplikasi dan menghasilkan URL unik: `https://[project-name]-[hash]-[team].vercel.app`.
2. **Proteksi Deployment Staging (*Deployment Protection*):**
   - Mengacu pada standar privasi **UU PDP**, lingkungan Preview dilarang terbuka bebas untuk umum.
   - Aktifkan fitur **Vercel Authentication** atau **Password Protection** di menu *Settings > Deployment Protection* agar hanya tim penguji internal yang dapat mengakses Preview URL.
3. **Pemeriksaan Build Logs & Kompatibilitas:**
   - Agent wajib memvalidasi bahwa tidak ada peringatan *type error*, *ESLint error*, atau *missing environment variables* pada log build Vercel:
   ```bash
   # Memeriksa status build lokal persis seperti lingkungan Vercel:
   vercel build
   ```

---

## 6. PROSEDUR RILIS & ROLLBACK DI STAGE 7 (OPERATIONS)

### 6.1 Prosedur Rilis Produksi Baku (Production Release)
1. Seluruh pengujian di Stage 6 telah berstatus **PASSED** dan disetujui User (*Review Gate*).
2. Lakukan merge dari branch staging ke branch `main`.
3. Vercel secara otomatis mengeksekusi build produksi dengan zero-downtime deployment.
4. Verifikasi domain produksi (misal: `https://app.instansi.go.id` atau `https://app.bisnis.com`).

### 6.2 Prosedur Rollback Instan (*Instant Rollback*)
Jika terjadi kegagalan sistem kritis (*critical bug*) di lingkungan produksi:
1. Buka Vercel Dashboard -> Tab **Deployments**.
2. Pilih deployment stabil sebelumnya yang telah diverifikasi.
3. Klik tombol **Instant Rollback**.
4. Dalam hitungan detik (< 5 detik), Vercel akan mengalihkan 100% traffic domain produksi ke build sebelumnya tanpa perlu menjalankan proses build ulang.

---

## 7. OBSERVABILITAS & MONITORING KINERJA

Untuk mematuhi standar pemeliharaan perangkat lunak **IEEE Std 1219** pada `OPERATIONS.md`:

1. **Vercel Speed Insights (Core Web Vitals):**
   - Memantau metrik performa nyata pengguna: LCP (*Largest Contentful Paint*), FID/INP (*Interaction to Next Paint*), dan CLS (*Cumulative Layout Shift*). Target skor: Minimal 90 (Good).
2. **Vercel Web Analytics:**
   - Melacak jumlah pengunjung, negara asal, dan halaman yang diakses secara ramah privasi tanpa cookie pihak ketiga (patuh GDPR & UU No. 27/2022 PDP).
3. **Log Drains (Audit Trail Keamanan):**
   - Untuk kepatuhan **BSSN SPBE No. 4/2021**, log akses HTTP dan log error serverless dapat dialirkan (*drained*) secara otomatis ke sistem SIEM eksternal (seperti Datadog, Axiom, atau Better Stack) untuk retensi data minimal 1 tahun.

---

## 8. INDIKATOR AUDIT DEPLOYMENT DI STAGE 6 & 7 (CHECKLIST)

| Item Verifikasi | Metode Audit | Kriteria Lolos (Pass) |
|---|---|---|
| **Region Komputasi** | Cek header respon `x-vercel-id` | Mengandung kode `sin1` (Singapura). |
| **Security Headers** | Scan URL via `securityheaders.com` atau `curl -I` | Mendapatkan grade A / A+ (HSTS, CSP, X-Frame DENY aktif). |
| **Proteksi Preview** | Buka URL Preview tanpa sesi login Vercel | Menampilkan halaman login/password protection. |
| **Zero Build Warning** | Periksa log `vercel build` | 0 warning kritis, 0 type error, 0 linting error. |
| **SSL/TLS Status** | Periksa sertifikat di browser | TLS 1.3 terpasang valid dengan masa berlaku otomatis diperbarui. |

