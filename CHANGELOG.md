# Changelog - Pakem Framework (Blueprint Governance)

Dokumen ini mencatat riwayat rilis dan evolusi resmi dari repositori **Pakem Framework**.

Format dokumen ini mengacu pada [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan mematuhi penomoran versi [Semantic Versioning (SemVer 2.0.0)](https://semver.org/lang/id/).

> 💡 **Petunjuk Pengembang (Saat Membuat Proyek Aplikasi Baru):**  
> Jika Anda meng-clone atau menggunakan template repositori ini untuk membangun aplikasi baru (misal: Portal Helpdesk, E-Commerce, dll.), file `CHANGELOG.md` ini akan direset oleh Agent pada saat inisialisasi proyek menggunakan templat bersih di:  
> `.agents/skills/operations-maintenance/resources/CHANGELOG.template.md`

---

## [Unreleased]

### Added
- **Proteksi Sinkronisasi Upstream (.gitattributes):** Pembuatan file baseline `.gitattributes` di root dan penambahan aturan kaku `RULE-GIT-002` pada `.agents/rules/04-git-workflow-rules.md` untuk mengunci strategi `merge=ours` pada file identitas proyek lokal (`PROJECT_STATE.md`, `CHANGELOG.md`, `README.md`).
- **Panduan Standar Upstream Sync:** Pembuatan panduan komprehensif `KB/standards/knowledge-base-upstream-sync-gitattributes.md` mengenai mitigasi konflik merge dan prosedur rekonsiliasi upstream oleh AI Agent.

---

## [2.1.0] - 2026-11-19

### Added
- **Tata Kelola Git Commit Terstandarisasi:** Pembuatan panduan baku `KB/standards/knowledge-base-git-commit-standards.md` berbasis Conventional Commits v1.0.0 dan The 7 Golden Rules.
- **Skill Otomasi Git Commit:** Menghadirkan skill `.agents/skills/git-commit/` untuk otomasi inspeksi diff, audit atomisitas/keamanan, dan generator pesan commit siap salin.
- **Aturan Tata Kelola Alur Kerja Git (`RULE-GIT-001`):** Menetapkan eksekusi `git commit` dan `git push` sebagai *Protected Action* mutlak di `.agents/rules/04-git-workflow-rules.md` (larangan commit mandiri oleh Agent).
- **Single-Task Execution Constraint:** Mengunci aturan 1 Task = 1 Commit = 1 Handoff di `AGENTS.md` serta penambahan kolom target commit di `IMPLEMENTATION_PLAN.template.md`.
- **Standar & Panduan Changelog SemVer:** Pembuatan panduan `KB/standards/knowledge-base-changelog-semver.md` berbasis Keep a Changelog v1.1.0 dan SemVer 2.0.0.
- **Pemisahan Templat Bersih Proyek Baru:** Menghadirkan templat bersih `CHANGELOG.template.md`, `PROJECT_STATE.template.md`, dan `README.template.md` agar riwayat master framework terisolasi dari aplikasi turunan.
- **Knowledge Base Basis Data & BaaS:** Menambahkan panduan arsitektur PostgreSQL (`KB/tech-stacks/postgresql.md`) dan ekosistem Supabase (`KB/tech-stacks/supabase.md`).
- **Knowledge Base Deployment Vercel:** Menambahkan panduan deployment Vercel (`KB/tech-stacks/vercel.md`) dengan konfigurasi region `sin1` dan integrasi AI MCP server.

### Changed
- **Penyederhanaan Model AI:** Menghapus dokumen `AI_MODEL_ROUTING.md` dan beralih ke prinsip *Single-Model / Model-Agnostic Operation* di seluruh tahapan pengembangan.
- **Format Laporan Handoff:** Memperbarui format pelaporan di `AGENTS.md` dengan menyematkan kotak Saran Commit Git siap salin untuk GitHub Desktop.

---

## [2.0.0] - 2026-11-06

### Added
- Inisialisasi tata kelola awal Pakem Framework (IEEE 1233/830, ISO 42010, ISO 9241, C4 Model, 3NF, OpenAPI 3.0, NIST RBAC, ISO 27001, BSSN No. 4/2021, UU PDP No. 27/2022, IEEE 730/829, serta IEEE 1063/1219).
- Restrukturisasi Knowledge Base 3 pilar (`standards/`, `security-compliance/`, `tech-stacks/`).
- Buku saku mitigasi kerentanan keamanan OWASP & MITRE CWE Top 25.
