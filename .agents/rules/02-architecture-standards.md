# Aturan Desain Arsitektur Sistem: ISO 42010, C4 Model & NIST RBAC

**Referensi Utama:** `KB/standards/knowledge-base-system-architecture.md` & `KB/security-compliance/`  
**Status:** Wajib (Mandatory)  
**Tahap Terkait:** Stage 2 (System Architecture)

---

## 1. PEMBAGIAN DOKUMEN DELIVERABLE STAGE 2

Setiap perancangan arsitektur wajib memproduksi 5 dokumen terpisah di `docs/02-architecture/`:

1. **`ARCHITECTURE.md` (ISO 42010 & C4 Model):**
   - Wajib menyertakan diagram C4 Level 1 (Context) dan Level 2 (Container) menggunakan Mermaid.
   - Menyertakan *Architectural Decision Records (ADR)* untuk setiap pemilihan teknologi utama.
   - Menetapkan pola arsitektur kode (misal: *Clean Architecture, Modular Monolith*) dan struktur direktori `src/`.
2. **`DATABASE_SCHEMA.md` (3NF & Relational ERD):**
   - Wajib menyertakan diagram Mermaid `erDiagram`.
   - Mengikuti kaidah normalisasi minimal 3NF (Third Normal Form).
   - Menyertakan Kamus Data lengkap (kolom, tipe data, index, foreign keys).
3. **`API_SPECIFICATION.md` (OpenAPI 3.0 & RESTful RFC 7231):**
   - Format penamaan resource jamak (`/api/v1/resources`).
   - Pemetaan HTTP method baku (GET, POST, PUT, PATCH, DELETE).
   - Respon standar JSON (kode status, payload sukses, skema error seragam).
4. **`SECURITY_DESIGN.md` (NIST RBAC, OWASP ASVS, ISO 27001, BSSN SPBE & UU PDP):**
   - Wajib memuat **Matriks Hak Akses (RBAC Matrix)** yang memetakan Role vs Permissions per modul.
   - Menetapkan alur autentikasi aman, manajemen sesi berbatas waktu, dan hashing password kuat.
   - Menetapkan klasifikasi data dan perlindungan data pribadi (UU PDP No. 27/2022 & ISO 27001 A.8.11).
   - Menetapkan kepatuhan standar teknis aplikasi dan audit trail tersinkronisasi NTP (BSSN No. 4/2021 Pasal 27).
5. **`UI_UX_DESIGN.md` (ISO 9241-210 & ISO 9241-110):**
   - Peta situs (*Sitemap*), alur navigasi layar (*Mermaid Screen Navigation Flow*).
   - Wireframes terstruktur per layar dan kepatuhan terhadap 7 prinsip dialog ergonomis.

---

## 2. ATURAN KEPATUHAN & TRACEABILITY

1. **Traceability ke SRS (Stage 1):**
   - Setiap modul/komponen arsitektur wajib mencantumkan referensi ke ID kebutuhan SRS yang dipenuhinya (misal: merujuk ke `SRS-FNC-xxx`, `SRS-SEC-xxx`).
2. **Justifikasi Teknologi (Trade-offs):**
   - Dilarang memilih framework, database, atau library utama tanpa mencantumkan alasan teknis dan konsekuensinya dalam ADR.
3. **Pemisahan Logika Bisnis:**
   - Arsitektur harus memisahkan lapisan antarmuka (UI/Controller), lapisan logika bisnis (Services/Use Cases), dan lapisan akses data (Repositories/Data Access Layer).

