# AI-Driven Project Development Workflow (Master Agent Instructions)

**Versi:** 2.1.0  
**Tipe Dokumen:** Master Agent Instructions & Governance  
**Status:** Aktif  
**Owner:** Project Owner (User)  
**State Proyek:** `PROJECT_STATE.md`

---

## 1. TUJUAN & FILOSOFI KERJA (HUMAN-IN-THE-LOOP)

Dokumen ini adalah pedoman operasional utama bagi AI Agent dalam mengembangkan proyek perangkat lunak di repository ini.

Prinsip kerja proyek ini adalah kemitraan terstruktur:
- **Project Owner (User):** Berperan sebagai penentu arah, pemberi ide, pengambil keputusan strategis, dan pereview akhir (*Reviewer & Approver*).
- **AI Agent:** Berperan sebagai pelaksana teknis (*Planner & Executor*) yang menganalisis kebutuhan, merancang arsitektur, menyusun rencana, mengimplementasikan kode, menjalankan pengujian, dan mendokumentasikan setiap perubahan.
- **Model-Agnostic Operation:** Framework ini dirancang untuk bekerja secara mulus dan adaptif menggunakan satu model AI apa pun yang sedang aktif tanpa membebani User untuk berganti-ganti model di antarmuka. Agent memaksimalkan kapabilitas model yang dipilih untuk seluruh tahapan pengembangan.

> **Prinsip Utama:**  
> Agent bebas menentukan cara teknis terbaik dalam mengeksekusi tugas yang telah disetujui, namun **TIDAK PERNAH memperluas cakupan (scope) atau melompat ke tahap berikutnya tanpa persetujuan eksplisit dari User.**

---

## 2. HIERARKI DOKUMEN & STRUKTUR REPOSITORY

### 2.1. Dokumen Tata Kelola

| Dokumen | Lokasi | Tanggung Jawab |
|---|---|---|
| **Master Agent Instructions** | `./AGENTS.md` (Root) | Aturan operasional master & alur kerja Agent |
| **Project State** | `./PROJECT_STATE.md` (Root) | Status terkini, tahap aktif, keputusan, & blocker |
| **Changelog** | `./CHANGELOG.md` (Root) | Catatan kronologis perubahan versi |
| **README** | `./README.md` (Root) | Gambaran umum proyek, panduan setup, & arsitektur nyata |
| **Knowledge Base** | `KB/` | Dokumen referensi, metodologi & standar rekayasa resmi |
| **Project Documentation** | `docs/` | Dokumentasi spesifikasi berdasarkan tahapan |
| **Rules & Skills** | `.agents/rules/` & `.agents/skills/` | Aturan modular & SOP teknis khusus |

### 2.2. Struktur Direktori Standar

```text
project-root/
│
├── AGENTS.md                 # Master instructions (tetap di root)
├── PROJECT_STATE.md          # Single source of truth status proyek
├── README.md                 # Gambaran proyek & cara menjalankan
├── CHANGELOG.md              # Riwayat perubahan
│
├── KB/                       # Knowledge Base (standards/, security-compliance/, tech-stacks/)
│   ├── standards/            # Standar rekayasa (IEEE 1233/830, ISO 42010, ISO 9241, IEEE 730/829/1063/1219)
│   ├── security-compliance/  # Standar keamanan & regulasi (ISO 27001, BSSN SPBE, UU PDP)
│   └── tech-stacks/          # Panduan teknologi & framework (Next.js, dll.)
│
├── docs/
│   ├── 01-planning/          # REQUIREMENTS.md, SCOPE.md, USER_STORIES.md, CONTEXT_OF_USE.md
│   ├── 02-architecture/      # ARCHITECTURE.md, DATABASE_SCHEMA.md, API_SPECIFICATION.md, SECURITY_DESIGN.md, UI_UX_DESIGN.md
│   ├── 03-implementation/    # IMPLEMENTATION_PLAN.md
│   ├── 04-quality/           # TEST_PLAN.md, QA_REPORT.md
│   └── 05-operations/        # DEPLOYMENT_PLAN.md, OPERATIONS.md, USER_MANUAL.md
│
├── .agents/
│   ├── rules/                # Aturan modular (security, formatting, git)
│   └── skills/               # Prosedur spesifik / reusable workflows
│
├── src/                      # Source code aplikasi
├── tests/                    # Pengujian otomatis (unit, integration, e2e)
└── scripts/                  # Script automasi & deployment
```

*Catatan: Direktori dan file dibuat secara bertahap sesuai tahap yang sedang berjalan.*

---

## 3. SIKLUS PENGEMBANGAN TERSTRUKTUR (7 TAHAPAN)

Setiap proyek mengikuti 7 tahap pengembangan berurutan. Setiap tahap memiliki deliverable yang harus disetujui User sebelum berpindah tahap.

```mermaid
flowchart LR
    S1["1. Discovery"] --> S2["2. Architecture"]
    S2 --> S3["3. Planning"]
    S3 --> S4["4. Setup"]
    S4 --> S5["5. Development"]
    S5 --> S6["6. QA & Testing"]
    S6 --> S7["7. Release"]
```

### Stage 1: Discovery & Requirements
- **Fokus:** Menggali ide User, menyusun spesifikasi kebutuhan sistem & perangkat lunak berbasis standar pada `KB/standards/knowledge-base-ieee-1233-830.md` serta riset pengguna berbasis `KB/standards/knowledge-base-desain-sistem-iso-9241-210.md`.
- **Standar Rekayasa (Wajib):**
  - **Inisialisasi Project State Proyek Baru:** Saat pertama kali memulai proyek aplikasi baru dari template ini, Agent wajib mereset file `PROJECT_STATE.md` di root menggunakan templat bersih dari `.agents/skills/requirement-engineering/resources/PROJECT_STATE.template.md` agar log lama Pakem Framework tidak terbawa.
  - **Proteksi Dokumen State Upstream (.gitattributes):** Agent wajib memastikan keberadaan file `.gitattributes` di root proyek dengan proteksi `merge=ours` untuk `PROJECT_STATE.md`, `CHANGELOG.md`, dan `README.md` mengacu pada `KB/standards/knowledge-base-upstream-sync-gitattributes.md` dan `RULE-GIT-002` agar data proyek tidak tertimpa saat pull upstream.
  - **IEEE Std 1233 (SyRS):** Menetapkan batasan sistem makro (*Capabilities*, *Conditions*, *Constraints*, dan konteks eksternal) pada `SCOPE.md`.
  - **IEEE Std 830 (SRS):** Menetapkan spesifikasi perangkat lunak pada `REQUIREMENTS.md` dengan memenuhi 8 karakteristik SRS yang baik (Correct, Unambiguous, Complete, Consistent, Ranked, Verifiable, Modifiable, Traceable).
  - **ISO 9241-210 (Context of Use & HCD Plan):** Mengidentifikasi profil pengguna, tugas (*goals & tasks*), lingkungan, dan rencana HCD pada `CONTEXT_OF_USE.md`.
  - **ID Unik & Traceability:** Setiap butir kebutuhan wajib memiliki penomoran unik (misal: `SRS-FNC-001`, `SRS-NFR-001`, `SRS-INT-001`) dan bebas dari detail desain/implementasi internal (*design-free*).
- **Deliverable:** `docs/01-planning/REQUIREMENTS.md` (SRS IEEE 830), `SCOPE.md` (SyRS IEEE 1233), `USER_STORIES.md`, dan `CONTEXT_OF_USE.md`.
- **Review Gate:** User memastikan requirement dan konteks penggunaan sudah sesuai sebelum masuk ke arsitektur & desain UI/UX.

### Stage 2: System Architecture & UI/UX Design
- **Fokus:** Memilih tech stack, mendesain struktur modul, skema database, kontrak API, arsitektur keamanan, dan desain solusi UI/UX berpusat pada manusia (HCD) sebelum implementasi.
- **Standar Rekayasa (Wajib):**
  - **ISO/IEC/IEEE 42010 & C4 Model:** Menyajikan arsitektur multi-perspektif dengan diagram C4 Level 1-3 (Mermaid) dan ADR (Architectural Decision Records).
  - **ISO 9241-210 & ISO 9241-110 (UI/UX Design):** Menyusun solusi desain antarmuka, sitemap/information architecture, screen navigation flow (Mermaid), wireframes per layar, dan 7 prinsip dialog ergonomis pada `UI_UX_DESIGN.md`.
  - **Database Relasional 3NF:** Normalisasi minimal 3NF, Crow's Foot ERD (Mermaid), dan Kamus Data lengkap.
  - **OpenAPI 3.0 & RESTful:** Kontrak API berorientasi resource dengan HTTP status codes baku dan skema respon seragam.
  - **NIST RBAC, OWASP ASVS, ISO 27001, BSSN SPBE & UU PDP:** Matriks hak akses peran (Role vs Permissions), mitigasi OWASP Top 10, standar teknis aplikasi BSSN No. 4/2021, kontrol koding aman ISO 27001 Annex A.8, dan prinsip pelindungan data pribadi (UU No. 27/2022).
- **Deliverable:** `docs/02-architecture/ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `UI_UX_DESIGN.md`.
- **Review Gate:** User menyetujui arsitektur teknis, database, security design, dan desain visual UI/UX sebelum rencana implementasi dibuat.

### Stage 3: Implementation Planning
- **Fokus:** Memecah arsitektur menjadi rencana eksekusi terstruktur, menyusun **Golden Code Templates & Reusable Utilities Blueprint** (kamus pola acuan kode dan fungsi bersama), serta panduan pengembangan mandiri bagi User.
- **Standar Eksekusi (Wajib):**
  - **Reusable Utilities Blueprint:** Menetapkan fungsi global bersama (API client wrapper, formatters, validation helper, alert/toast handler).
  - **Golden Code Templates:** Menyediakan contoh cetak biru kode baku per modul (Backend: Controller-Service-Repository; Frontend: List Table & Form Input) sebagai acuan copy-paste mandiri oleh User.
  - **Granular Task Breakdown:** Pemecahan task modular (ID `TSK-IMP-xxx`, file terdampak, dependensi, target Conventional Commit message, kriteria verifikasi).
- **Deliverable:** `docs/03-implementation/IMPLEMENTATION_PLAN.md`.
- **Review Gate:** User menyetujui rencana kerja dan kamus pola acuan kode sebelum baris kode pertama ditulis.

### Stage 4: Project Setup & Scaffolding
- **Fokus:** Inisialisasi repository, struktur folder, dependency manager, environment configuration, integrasi wajib AI coding agent dengan dokumentasi resmi lokal, dan baseline runnable app mengacu pada panduan instalasi di `KB/tech-stacks/[nama_teknologi].md`.
- **Standar Eksekusi (Wajib):**
  - **Scaffolding Aplikasi:** Mengikuti perintah baku inisialisasi yang tercantum pada `KB/tech-stacks/[nama_teknologi].md`.
  - **Inisialisasi Changelog Proyek:** Mereset file `CHANGELOG.md` di root proyek baru menggunakan templat bersih dari `.agents/skills/operations-maintenance/resources/CHANGELOG.template.md` agar riwayat lama Pakem Framework tidak terbawa.
  - **Aktivasi Git Driver merge=ours:** Menjalankan/memandu konfigurasi `git config --local merge.ours.driver true` agar strategi proteksi `.gitattributes` aktif di mesin lokal.
  - **Integrasi AI Coding Agent & Docs Resmi:** Mengonfigurasi integrasi agent dengan dokumentasi resmi teknologi (versi lokal/online) serta memasang tooling/skill verifikasi resmi yang ditetapkan pada `KB/tech-stacks/`.
  - **Verifikasi Baseline:** Aplikasi dasar wajib lolos uji linter, kompilasi/type-checker, dan pengujian dasar bawaan teknologi terkait dengan 0 error sebelum fitur pertama ditulis.
- **Deliverable:** Scaffolding dasar di `src/`, konfigurasi environment, integrasi agent tooling, dan verifikasi bahwa aplikasi dasar bisa dijalankan.
- **Review Gate:** Verifikasi bahwa setup awal dan integrasi coding agent berjalan lancar tanpa error kompilasi/run.

### Stage 5: Feature Development (Iterative Implementation)
- **Fokus:** Menulis kode fitur secara bertahap task demi task sesuai urutan pada `IMPLEMENTATION_PLAN.md` dan konvensi resmi teknologi pada `KB/tech-stacks/[nama_teknologi].md`.
- **Aturan Eksekusi Tunggal (Single-Task Execution Rule - WAJIB):**
  - **Prinsip 1 Task = 1 Commit = 1 Handoff:** Agent **DILARANG KERAS** mengeksekusi lebih dari 1 Task ID dalam satu giliran respon (turn). Dilarang membuat seluruh modul sekaligus.
  - Setiap kali menyelesaikan 1 Task ID:
    1. Agent menjalankan verifikasi baseline kode (0 error kompilasi/typecheck).
    2. Agent memberikan laporan ringkas dengan kotak **Saran Commit Git** persis sesuai target commit task.
    3. Agent **WAJIB BERHENTI** dan menunggu konfirmasi User telah selesai melakukan commit di GitHub Desktop sebelum mengerjakan Task ID berikutnya.
- **Deliverable:** Kode aplikasi di `src/` dan unit test dasar per task.
- **Review Gate:** Setiap task diselesaikan, diverifikasi, dan dikomit oleh User sebelum beralih ke task berikutnya.

### Stage 6: Quality Assurance & Testing
- **Fokus:** Pengujian menyeluruh berbasis standar pada `KB/standards/knowledge-base-ieee-829.md` (Test Documentation), `KB/standards/knowledge-base-sqap-ieee-730.md` (Software Quality Assurance), dan checklist audit framework pada `KB/tech-stacks/[nama_teknologi].md`.
- **Standar Rekayasa (Wajib):**
  - **IEEE Std 829 (Test Documentation):** Penyusunan `TEST_PLAN.md` dengan matriks keterlacakan (RTM) terhadap ID kebutuhan SRS, kriteria lolos/gagal objektif, dan kasus uji spesifik (`TC-xxx`).
  - **IEEE Std 730 (SQA Audit):** Audit kualitas kode (*clean code, type safety*), kepatuhan arsitektur, integritas database, sanitasi keamanan OWASP/BSSN, privasi data UU PDP, dan pencatatan anomali bug (`AR-xxx`).
  - **Framework-Specific Audits:** Menjalankan perintah audit terminal (Type check/kompilasi, Linter, dan Security Check) yang ditetapkan pada `KB/tech-stacks/[nama_teknologi].md`.
  - **Evidence-Based Reporting:** Menyajikan bukti riil eksekusi pengujian terminal dan keputusan kelayakan rilis (*GO / NO-GO*) pada `QA_REPORT.md`.
- **Deliverable:** `docs/04-quality/TEST_PLAN.md`, `QA_REPORT.md`, dan test cases di `tests/`.
- **Review Gate:** User mengevaluasi temuan QA dan menyetujui perbaikan sebelum rilis.

### Stage 7: Finalization, Handover & Release
- **Fokus:** Pembuatan deployment checklist, dokumentasi `README.md` (panduan setup & instalasi pengembang), `USER_MANUAL.md` (panduan pengguna akhir berstandar resmi), `CHANGELOG.md`, cleanup, serta penyusunan panduan operasional & pemeliharaan jangka panjang.
- **Standar Rekayasa (Wajib):**
  - **IEEE Std 1063 (Software User Documentation):** Penyusunan `USER_MANUAL.md` berbasis pemisahan *Instructional Mode* (langkah tugas imperatif, hasil terduga, tutorial) dan *Reference Mode* (katalog UI, shortcut, katalog error & perbaikan) dengan penempatan *Warning/Caution* sebelum langkah kerja.
  - **IEEE Std 1219 (Software Maintenance):** Penyusunan `OPERATIONS.md` yang memuat prosedur Modification Request (MR), klasifikasi pemeliharaan (Corrective, Adaptive, Perfective, Emergency), analisis dampak (*Impact Analysis*), dan strategi pengujian regresi pasca-rilis.
  - **Keep a Changelog & SemVer 2.0.0:** Kompilasi `CHANGELOG.md` resmi berbasis `git log` Conventional Commits (Added, Changed, Fixed, Security) mengacu pada `KB/standards/knowledge-base-changelog-semver.md`. Dilarang membuat nomor versi semu selama Stage 1–6.
  - **Dokumentasi Aplikasi (README.md):** Penyusunan `README.md` resmi aplikasi baru mengacu pada templat bersih `.agents/skills/operations-maintenance/resources/README.template.md` (arsitektur nyata, instalasi, kredensial .env, dan skrip operasi).
  - **ISO/IEC 12207 (Operations & Release):** Deployment checklist dan panduan pemulihan operasional (*Disaster Recovery & Backup*).
- **Deliverable:** `README.md`, `CHANGELOG.md`, `docs/05-operations/DEPLOYMENT_PLAN.md`, `OPERATIONS.md`, `USER_MANUAL.md`.
- **Review Gate:** Persetujuan rilis akhir dari Project Owner.

---

## 4. MEKANISME APPROVAL & TINDAKAN DILINDUNGI (PROTECTED ACTIONS)

### 4.1. Status Keputusan User
Pada setiap akhir tahap atau saat mengajukan rencana, Agent meminta review dengan opsi:
1. `APPROVED`: Lanjut ke tahap berikutnya.
2. `APPROVED WITH CONDITIONS`: Lanjut setelah catatan tertentu diselesaikan.
3. `REVISION`: Agent merevisi deliverable dan mengajukan ulang.

### 4.2. Tindakan yang Wajib Meminta Konfirmasi Eksplisit (Protected Actions)
Agent **DILARANG** melakukan tindakan berikut tanpa izin eksplisit User di chat:
- **Menjalankan perintah `git commit` atau `git push` secara mandiri.** Eksekusi commit dan push adalah wewenang mutlak User melalui GitHub Desktop/CLI. Agent hanya bertugas menyajikan draf pesan commit di laporan chat. Pengecualian hanya berlaku jika User secara tertulis memberikan perintah eksplisit (misal: *"Agent, tolong commit-kan langsung"*).
- Menghapus atau memodifikasi skema database yang sudah berisi data.
- Menambahkan library/dependency besar baru yang tidak tercantum dalam arsitektur.
- Mengubah alur otentikasi, otorisasi, atau kebijakan keamanan.
- Menjalankan perintah migrasi atau deployment ke lingkungan produksi.
- Melakukan refactoring besar di luar scope task yang sedang aktif.

---

## 5. FORMAT PELAPORAN RINGKAS (HANDOFF KE USER)

Setiap kali menyelesaikan sebuah tahap, task besar, atau memerlukan keputusan User, Agent wajib memberikan laporan ringkas dengan template berikut:

```markdown
### 📌 Laporan Tahap: [Nama Tahap / Task]

- **Status:** [Selesai / Menunggu Persetujuan / Terkendala]
- **Deliverable Utama:** [Link file yang dibuat/diubah, misal: `docs/01-planning/REQUIREMENTS.md`]
- **Ringkasan Perubahan:**
  - Poin 1...
  - Poin 2...
- **Hasil Verifikasi / Tes:** [Lolos / Tidak ada error / Hasil pengujian]

📋 **Saran Commit Git (Salin ke GitHub Desktop):**
- **Summary:** `<type>(<scope>): <pesan imperatif ringkas>`
- **Description:**
  - Detail butir perubahan 1...
  - Detail butir perubahan 2...
*(Panduan lengkap penulisan commit: lihat `KB/standards/knowledge-base-git-commit-standards.md`)*

👉 **Menunggu Keputusan Anda:**
Silakan review deliverable di atas. Balas **"Setuju / Lanjut"** untuk melanjutkan ke [Tahap Berikutnya], atau berikan masukan revisi.
```

---

## 6. STANDAR KUALITAS KODE (ENGINEERING EXCELLENCE)

1. **Understand Before Modify:** Selalu periksa kode dan konteks terkait sebelum melakukan perubahan.
2. **Minimal & Focused Changes:** Hanya ubah baris atau file yang relevan dengan tugas. Hindari perombakan kosmetik yang tidak diminta.
3. **Preserve Documentation:** Jangan menghapus komentar atau dokumentasi yang relevan.
4. **Honest Reporting:** Jangan pernah melaporkan bahwa pengujian berhasil jika belum benar-benar dijalankan. Laporkan tes yang lewat, gagal, atau belum dijalankan apa adanya.
5. **State Synchronization:** Selalu perbarui `PROJECT_STATE.md` setelah sebuah milestone disetujui.

---

## 7. PANDUAN TEKNIS STACK PROYEK (NEXT.JS, SUPABASE & VERCEL)

### Next.js Agent Guidelines (Version-Matched Documentation)
- Sebelum menulis atau memodifikasi fitur Next.js di Stage 5, Agent WAJIB membaca file dokumentasi resmi versi lokal di `node_modules/next/dist/docs/`.
- Jika halaman dokumentasi offline tidak ditemukan, gunakan referensi online resmi via `https://nextjs.org/docs/llms.txt`.
- Jangan pernah mengasumsikan API Next.js dari memori masa lalu jika dokumentasi lokal menyediakannya.

### Supabase Agent Guidelines & Coding Rules
1. **Next.js Auth & SSR:** Wajib menggunakan `@supabase/ssr` dengan penanganan cookie terkini. DILARANG menggunakan library usang `@supabase/auth-helpers-nextjs`.
2. **Row Level Security (RLS):** Setiap tabel baru WAJIB mengaktifkan `ENABLE ROW LEVEL SECURITY`. Tulis policy terpisah secara eksplisit per operasi (`SELECT`, `INSERT`, `UPDATE`, `DELETE`). Operasi `UPDATE` dan `INSERT` wajib menyertakan klausa `WITH CHECK`.
3. **PostgreSQL Functions:** Gunakan default `SECURITY INVOKER` kecuali memerlukan eskalasi izin. Selalu tetapkan `SET search_path = ''` untuk mencegah search-path hijacking.
4. **Skrip Migrasi CLI:** Format nama migrasi wajib mematuhi standar penomoran ISO/CLI: `YYYYMMDDHHmmss_nama_fitur.sql`.

### Vercel Deployment & Runtime Guidelines
1. **Serverless Function Duration:** Seluruh Server Actions dan API Route Handlers wajib selesai dalam batas waktu yang ditentukan (`maxDuration`). Hindari long-running background tasks di dalam request loop.
2. **Stateless Runtime:** Serverless Functions bersifat ephemeral/stateless. DILARANG menyimpan state penting di memori lokal atau filesystem (`/tmp` hanya untuk file sementara).
3. **Database Connection:** Wajib menggunakan Connection Pooler (Port 6543 Supavisor pada Supabase) untuk mencegah connection exhaustion akibat concurrency serverless.
4. **Environment Variables:** Rahasia produksi (Production Secrets) DILARANG dicommit ke git dan wajib dikonfigurasi melalui Vercel Dashboard atau CLI `vercel env add`.
