# Project State

**Proyek:** Pakem Framework  
**Terakhir Diperbarui:** 2026-11-19  
**Stage Saat Ini:** Stage 0 - Template & Governance Ready  
**Status Approval:** READY_TO_START  

---

## 1. IKHTISAR PROYEK
- **Deskripsi:** Pakem Framework adalah Cetak Biru Rekayasa Perangkat Lunak Berbasis AI (Standardized AI-Driven Software Engineering Framework) yang menetapkan standar baku pengembangan, alur bertahap yang tertib (7-Stage SDLC), kepatuhan regulasi siber nasional (BSSN SPBE & UU PDP), standar rekayasa formal (IEEE & ISO), serta benteng pertahanan keamanan anti-bobol (OWASP & MITRE CWE).
- **Tech Stack:** Modular (Mendukung Next.js, PostgreSQL, Supabase, Vercel, Laravel, Python, dll.).

---

## 2. STATUS SIKLUS PENGEMBANGAN (7 TAHAPAN)

| Stage | Nama Tahapan | Status | Deliverable Utama | Tanggal Selesai |
|---|---|---|---|---|
| Stage 1 | Discovery & Requirements | PENDING | `docs/01-planning/REQUIREMENTS.md`, `SCOPE.md`, `CONTEXT_OF_USE.md` | - |
| Stage 2 | System Architecture & UI/UX Design | PENDING | `docs/02-architecture/ARCHITECTURE.md`, `SECURITY_DESIGN.md`, `UI_UX_DESIGN.md` | - |
| Stage 3 | Implementation Planning | PENDING | `docs/03-implementation/IMPLEMENTATION_PLAN.md` | - |
| Stage 4 | Project Setup & Scaffolding | PENDING | Baseline runnable project | - |
| Stage 5 | Feature Development | PENDING | Source code di `src/` | - |
| Stage 6 | Quality Assurance & Testing | PENDING | `docs/04-quality/TEST_PLAN.md`, `QA_REPORT.md` | - |
| Stage 7 | Finalization & Release | PENDING | `README.md`, `CHANGELOG.md`, `USER_MANUAL.md` | - |

---

## 3. PROGRES MODUL & TASK AKTIF (WORK IN PROGRESS)
- **Modul Aktif:** Belum ada (Menunggu Stage 5)
- **Task Aktif:** Belum ada
- **Estimasi / Status Progres:** IDLE

---

## 4. LOG PROGRES SESI & HARIAN (PROGRESS LOG)
- **2026-11-06:** Inisialisasi tata kelola proyek terstruktur (IEEE 1233/830, ISO 9241, ISO 42010, C4 Model, 3NF, OpenAPI 3.0, NIST RBAC, ISO 27001, BSSN No. 4/2021, UU PDP No. 27/2022, IEEE 730/829, serta IEEE 1063/1219). Restrukturisasi Knowledge Base menjadi 3 pilar (`KB/standards/`, `KB/security-compliance/`, `KB/tech-stacks/`). Penyusunan Buku Saku Taktis Celah Keamanan & Mitigasi (`KB/security-compliance/knowledge-base-vulnerability-mitigation.md`) berbasis OWASP DevGuide, MITRE CWE Top 25, dan BSSN SPBE No. 4/2021. Seluruh templat dan benteng pertahanan operasional siap digunakan.
- **2026-11-09:** Penambahan panduan standar basis data terpadu pada `KB/tech-stacks/postgresql.md` (konvensi skema 3NF, UUIDv7, TIMESTAMPTZ UTC, least privilege role, indexing, zero-downtime migration, dan checklist audit). Penambahan panduan standar BaaS Supabase pada `KB/tech-stacks/supabase.md` (integrasi Next.js SSR `@supabase/ssr`, Python, Laravel, Row Level Security / RLS policies, mitigasi kebocoran service_role, data residency UU PDP/BSSN SPBE, dan indikator audit Stage 6). Penambahan panduan deployment Vercel pada `KB/tech-stacks/vercel.md` (integrasi AI Agent plugin/MCP server, konfigurasi `vercel.json` region `sin1`, alur Preview Deployments Stage 6, prosedur rilis & instant rollback Stage 7, serta kepatuhan security headers OWASP/BSSN). Seluruh panduan stack, database, dan infrastruktur deployment telah lengkap dan tersinkronisasi.
- **2026-11-13:** Penyederhanaan model AI menjadi *Single-Model* (hapus `AI_MODEL_ROUTING.md`). Penambahan standar Git commit internasional (`KB/standards/knowledge-base-git-commit-standards.md`) serta integrasi kotak saran commit otomatis di `AGENTS.md`.
- **2026-11-19:** Formalisasi rilis Pakem Framework v2.1.0: penguncian aturan *Single-Task Execution Rule* (1 Task = 1 Commit = 1 Handoff), skill `.agents/skills/git-commit/`, aturan kaku `.agents/rules/04-git-workflow-rules.md` (larangan commit mandiri Agent), penyusunan panduan `KB/standards/knowledge-base-changelog-semver.md`, isolasi templat bersih (`CHANGELOG.template.md`, `PROJECT_STATE.template.md`, `README.template.md`), dan pembaruan `CHANGELOG.md` resmi versi 2.1.0. Penambahan proteksi sinkronisasi upstream dengan file `.gitattributes` (`merge=ours`), aturan kaku `RULE-GIT-002`, dan panduan standar `KB/standards/knowledge-base-upstream-sync-gitattributes.md`.

---

## 5. CATATAN KEPUTUSAN & KESEPAKATAN
- **Model Governance:** Pengadopsian prinsip Single-Model (Model-Agnostic) secara penuh untuk menghilangkan friksi pergantian model di antarmuka UI. Framework memaksimalkan model apa pun yang dipilih User untuk seluruh tahapan 1-7.
- **Git Governance:** Mengadopsi Conventional Commits v1.0.0 & The 7 Golden Rules. Eksekusi `git commit` dan `git push` ditetapkan sebagai *Protected Action* (dilarang dieksekusi sepihak oleh Agent). Wewenang commit mutlak dipegang User via GitHub Desktop.
- **Changelog & Versioning Governance:** Mengadopsi Keep a Changelog & SemVer 2.0.0. Penomoran versi resmi hanya diterbitkan di Stage 7 (Release) berbasis kompilasi `git log`, sementara selama Stage 1–6 seluruh perubahan ditampung di bawah penampung sementara `## [Unreleased]`.
- **Project Template Isolation Governance:** Pemisahan tegas antara dokumen repositori master Pakem Framework (`README.md`, `PROJECT_STATE.md`, `CHANGELOG.md`) dan templat bersih untuk proyek turunan baru (`README.template.md`, `PROJECT_STATE.template.md`, `CHANGELOG.template.md`). Proyek baru wajib diinisialisasi menggunakan templat bersih agar riwayat master tidak terbawa.
- **Task & Execution Governance:** Mengunci aturan Single-Task Execution (1 Task = 1 Commit = 1 Handoff) di Stage 5. Agent dilarang mengeksekusi lebih dari 1 Task ID dalam 1 giliran untuk menjamin commit bersifat atomik di GitHub Desktop.

---

## 6. RISIKO & BLOCKER
- Tidak ada blocker saat ini.

---

## 7. LANGKAH BERIKUTNYA (NEXT STEPS)
1. User melakukan commit pembaruan proteksi .gitattributes di GitHub Desktop.
2. Inisialisasi proyek aplikasi riil pertama menggunakan Pakem Framework (Stage 1: Discovery & Requirements).
