---
name: system-architecture
description: Prosedur operasional untuk mengeksekusi Stage 2 (System Architecture & UI/UX Design) proyek perangkat lunak berbasis standar ISO/IEC/IEEE 42010, C4 Model, 3NF Database, OpenAPI 3.0, NIST RBAC, ISO 27001, BSSN SPBE, UU PDP, dan ISO 9241-210 UI/UX. Gunakan skill ini saat mendesain arsitektur teknis, skema database, kontrak API, arsitektur keamanan, dan desain solusi UI/UX.
---

# SOP Desain Arsitektur Sistem (Stage 2: System Architecture)

Skill ini memandu Agent dalam merancang arsitektur perangkat lunak yang kokoh, modular, dan terukur berdasarkan kebutuhan yang telah disetujui di Stage 1 (`docs/01-planning/REQUIREMENTS.md`), mengacu pada standar di `KB/standards/knowledge-base-system-architecture.md` dan `KB/standards/knowledge-base-desain-sistem-iso-9241-210.md`.

---

## 1. ALUR KERJA OPERASIONAL AGENT

Ketika Stage 1 telah berstatus `APPROVED` dan User memerintahkan masuk ke Stage 2:

1. **Evaluasi Kebutuhan & Rekomendasi Model:**
   - Tahap ini adalah kategori **High Risk**. Rekomendasikan penggunaan model **Claude Sonnet**.
   - Analisis seluruh kebutuhan fungsional (`SRS-FNC-xxx`), antarmuka (`SRS-INT-xxx`), dan keamanan (`SRS-SEC-xxx`).
2. **Ambil Templat Resmi dari `resources/`:**
   - Gunakan `resources/ARCHITECTURE.template.md` untuk menghasilkan `docs/02-architecture/ARCHITECTURE.md`.
   - Gunakan `resources/DATABASE_SCHEMA.template.md` untuk menghasilkan `docs/02-architecture/DATABASE_SCHEMA.md`.
   - Gunakan `resources/API_SPECIFICATION.template.md` untuk menghasilkan `docs/02-architecture/API_SPECIFICATION.md`.
   - Gunakan `resources/SECURITY_DESIGN.template.md` untuk menghasilkan `docs/02-architecture/SECURITY_DESIGN.md`.
   - Gunakan `resources/UI_UX_DESIGN.template.md` untuk menghasilkan `docs/02-architecture/UI_UX_DESIGN.md`.
3. **Penyusunan Desain Teknis & UI/UX yang Presisi:**
   - Susun diagram C4 Level 1 (Context) dan Level 2 (Container) dalam sintaks Mermaid.
   - Susun desain UI/UX berpusat pada manusia (HCD ISO 9241-210), sitemap, wireframes per layar, dan prinsip dialog ISO 9241-110.
   - Buat Architectural Decision Records (ADR) untuk setiap pilihan teknologi.
   - Rancang skema database normalisasi 3NF dengan diagram Mermaid `erDiagram`.
   - Definisikan kontrak API RESTful berbasis sumber daya (*resource-oriented*).
   - Buat matriks RBAC peran vs izin (*permissions*) secara detail.
4. **Perbarui Status Proyek:**
   - Perbarui [PROJECT_STATE.md](file:///c:/Users/hayat/Documents/CODING/new_project_setup/PROJECT_STATE.md) ke status `IN_PROGRESS (Stage 2)`.
5. **Kirim Laporan Handoff ke User:**
   - Laporkan ringkasan pilihan arsitektur dan minta persetujuan User sebelum masuk ke Stage 3 (Implementation Planning).

---

## 2. DAFTAR SUMBER DAYA TEMPLAT

Templat dokumen arsitektur baku terletak di folder pendukung skill ini:
- `resources/ARCHITECTURE.template.md` : Templat arsitektur sistem, C4 Model, ADR, dan struktur direktori `src/`.
- `resources/DATABASE_SCHEMA.template.md` : Templat skema database 3NF, ERD Mermaid, dan kamus data.
- `resources/API_SPECIFICATION.template.md` : Templat kontrak API RESTful (OpenAPI 3.0), payload, dan error responses.
- `resources/SECURITY_DESIGN.template.md` : Templat matriks RBAC, alur otentikasi, proteksi data OWASP ASVS, kontrol ISO 27001 Annex A.8, standar teknis BSSN No. 4/2021, dan prinsip pelindungan data pribadi (UU PDP).
- `resources/UI_UX_DESIGN.template.md` : Templat desain UI/UX berpusat pada manusia (HCD ISO 9241-210 & ISO 9241-110), sitemap, wireframes, dan design tokens.

