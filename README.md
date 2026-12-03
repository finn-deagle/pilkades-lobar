# Pakem Framework
> **Standardized AI-Driven Software Engineering Framework & Blueprint**  
> *Standar Baku, Alur Tertib, Keamanan Kedap, Eksekusi AI Terarah.*

---

## 1. TENTANG PAKEM FRAMEWORK

**Pakem Framework** adalah cetak biru (*blueprint*) dan sistem tata kelola rekayasa perangkat lunak berbasis AI yang dirancang untuk memastikan setiap proyek perangkat lunak dibangun secara **seragam, tertib, terdokumentasi rapi, dan memiliki benteng keamanan tingkat tinggi** sejak hari pertama.

Istilah **"Pakem"** diambil dari bahasa Indonesia/Jawa yang bermakna **pedoman baku, patokan paten, atau aturan dasar yang tidak boleh dilanggar**. 

Framework ini menjembatani kolaborasi antara:
- **Project Owner (User):** Sebagai penentu visi bisnis, pembuat keputusan strategis, dan pereview akhir (*Reviewer & Approver*).
- **AI Coding Agent (Antigravity):** Sebagai pelaksana teknis (*Planner & Executor*) yang menganalisis, merancang arsitektur, menyusun rencana kerja terstruktur, mengimplementasikan kode aman, dan mengaudit mutu.

---

## 2. EMPAT PILAR UTAMA PAKEM FRAMEWORK

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        PAKEM FRAMEWORK ARCHITECTURE                    │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Standar Rekayasa Formal      : IEEE 1233/830, ISO 42010, ISO 9241,  │
│                                   IEEE 730, IEEE 829, IEEE 1063, 1219   │
│ 2. Kepatuhan Hukum & Keamanan   : ISO 27001, BSSN No. 4/2021 (SPBE),    │
│                                   UU PDP No. 27/2022, OWASP DevGuide   │
│ 3. Pertahanan Taktis Anti-Bobol : MITRE CWE Top 25 (Anti-Webshell,     │
│                                   Anti-Judi Online, Anti-IDOR/SSRF)    │
│ 4. Eksekusi Modular Multi-Stack : Next.js, Laravel, Python, dll.       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. SIKLUS HIDUP PENGEMBANGAN 7 TAHAP (7-STAGE SDLC)

Setiap proyek yang dibangun menggunakan Pakem Framework wajib melewati 7 tahap berurutan dengan gerbang persetujuan (*Review Gates*):

```mermaid
flowchart LR
    S1["1. Discovery & SyRS/SRS"] --> S2["2. Architecture & UI/UX"]
    S2 --> S3["3. Implementation Plan"]
    S3 --> S4["4. Scaffolding & Setup"]
    S4 --> S5["5. Feature Development"]
    S5 --> S6["6. QA & SQA Audit"]
    S6 --> S7["7. Release & Maintenance"]
```

| Tahap | Fokus Utama | Standar Acuan | Deliverable Resmi |
|---|---|---|---|
| **Stage 1: Discovery** | Penggalian visi sistem, spesifikasi kebutuhan, profil pengguna | IEEE 1233 (SyRS), IEEE 830 (SRS), ISO 9241-210 | `docs/01-planning/` (`SCOPE.md`, `REQUIREMENTS.md`, `CONTEXT_OF_USE.md`, `USER_STORIES.md`) |
| **Stage 2: Architecture** | Desain teknis modular, skema 3NF, kontrak API, desain UI/UX, keamanan | ISO 42010, C4 Model, 3NF, OpenAPI 3.0, ISO 9241-110, NIST RBAC | `docs/02-architecture/` (`ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY_DESIGN.md`, `UI_UX_DESIGN.md`) |
| **Stage 3: Planning** | Pemecahan task granular, Golden Code Templates, fungsi reusable | Reusable Utilities Blueprint | `docs/03-implementation/IMPLEMENTATION_PLAN.md` |
| **Stage 4: Scaffolding** | Inisialisasi proyek, integrasi AI Agent dengan docs lokal, uji baseline | `KB/tech-stacks/[teknologi].md` | Baseline runnable app di `src/` (0 error) |
| **Stage 5: Development** | Koding fitur bertahap, Server Actions, validasi Zod ketat | Defensive Coding & Clean Code | Kode aplikasi di `src/` |
| **Stage 6: QA & Testing** | Pengujian fungsional, SQA audit, uji penetrasi mandiri 10 celah | IEEE 829, IEEE 730, OWASP, CWE Top 25 | `docs/04-quality/` (`TEST_PLAN.md`, `QA_REPORT.md`) |
| **Stage 7: Release** | Panduan operasional, manual pengguna resmi, prosedur pemeliharaan | IEEE 1063 (User Manual), IEEE 1219 (Maintenance), ISO 12207 | `docs/05-operations/` (`OPERATIONS.md`, `USER_MANUAL.md`, `DEPLOYMENT_PLAN.md`), `CHANGELOG.md` |

---

## 4. STRUKTUR DIREKTORI REPOSITORI

```text
pakem-framework/
│
├── AGENTS.md                 # Aturan Master AI Coding Agent & Tata Kelola
├── PROJECT_STATE.md          # Papan status aktif harian (Single Source of Truth)
├── README.md                 # Gambaran umum & panduan framework ini
├── CHANGELOG.md              # Catatan riwayat versi rilis
│
├── KB/                       # KNOWLEDGE BASE INDUK (3 PILAR)
│   ├── standards/            # Standar rekayasa (IEEE 1233/830, ISO 42010, ISO 9241, IEEE 730/829/1063/1219)
│   ├── security-compliance/  # Regulasi & keamanan (ISO 27001, BSSN SPBE, UU PDP, Buku Saku Mitigasi CWE/OWASP)
│   └── tech-stacks/          # Panduan teknologi modular (nextjs.md, laravel.md, dll.)
│
├── docs/                     # ARSIP DOKUMENTASI RESMI PROYEK
│   ├── 01-planning/          # Deliverable Stage 1
│   ├── 02-architecture/      # Deliverable Stage 2
│   ├── 03-implementation/    # Deliverable Stage 3
│   ├── 04-quality/           # Deliverable Stage 6
│   └── 05-operations/        # Deliverable Stage 7
│
├── .agents/                  # KUSTOMISASI ANTIGRAVITY AGENT
│   ├── rules/                # Aturan otomatis agent per tahapan
│   └── skills/               # SOP alur kerja & templat baku (resources/)
│
├── src/                      # Source code aplikasi (diisi pada Stage 4 & 5)
├── tests/                    # Pengujian otomatis (unit, integration, e2e)
└── scripts/                  # Skrip otomasi & deployment
```

---

## 5. CARA MENGGUNAKAN PAKEM FRAMEWORK UNTUK PROYEK BARU

1. **Salin Folder Induk:** Salin repositori ini ke folder baru untuk proyek Anda (misal: `my-awesome-app`).
2. **Buka di Antigravity IDE:** Buka folder tersebut di Antigravity.
3. **Mulai dari Stage 1:** Di kolom chat, sampaikan ide proyek Anda kepada Agent:  
   *"Halo, saya ingin membuat sistem [nama aplikasi] menggunakan teknologi [Next.js / Laravel / Python]..."*
4. **Ikuti Alur Bertahap:** Agent akan memandu Anda tahap demi tahap secara tertib sesuai pakem yang telah ditetapkan.

