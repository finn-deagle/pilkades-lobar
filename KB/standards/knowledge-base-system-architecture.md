# Knowledge Base Desain Arsitektur Sistem: ISO/IEC/IEEE 42010, C4 Model, OpenAPI & NIST RBAC

## Ringkasan Eksekutif & Pengantar

Dokumen *Knowledge Base* ini menetapkan standar rekayasa arsitektur perangkat lunak untuk **Stage 2 (System Architecture)**. Dokumen ini memadukan standar formal internasional dan standar industri modern:

1. **ISO/IEC/IEEE 42010:2011**: *Systems and software engineering — Architecture description* (Prinsip *Viewpoints & Views*).
2. **C4 Model (Simon Brown)**: Standar visualisasi hierarkis arsitektur (*Context, Containers, Components*).
3. **Standar Desain Database Relasional**: Teori Normalisasi Codd (1NF, 2NF, 3NF) & *Crow's Foot Entity-Relationship Diagram (ERD)*.
4. **OpenAPI Specification (OAS 3.0) & RESTful RFC 7231**: Standar kontrak antarmuka pemrograman aplikasi (API).
5. **NIST RBAC (ANSI/INCITS 359-2004) & OWASP ASVS**: Standar arsitektur keamanan dan kontrol akses berbasis peran.

---

## 1. ISO/IEC/IEEE 42010 & Konsep Architecture Viewpoints

Standar ISO/IEC/IEEE 42010 menetapkan bahwa arsitektur sistem tidak dapat digambarkan hanya melalui satu sudut pandang tunggal. Setiap arsitektur harus menyajikan pandangan (*views*) yang menjawab kekhawatiran (*concerns*) para pemangku kepentingan (*stakeholders*):

```text
[Kebutuhan Sistem (SRS IEEE 830)]
              │
              ▼
   [Desain Arsitektur Sistem]
              │
   ┌──────────┼──────────┬──────────┐
   ▼          ▼          ▼          ▼
[System    [Data      [Interface [Security
 View]      View]      View]      View]
 (C4 L1-3)  (3NF/ERD)  (OpenAPI)  (NIST RBAC)
```

1. **Struktur / Komponen (C4 Model)**: Bagaimana sistem dipecah menjadi kontainer dan komponen yang dapat dipelihara.
2. **Data & Informasi (Database Schema)**: Bagaimana entitas data disimpan, direlasikan, dan dijaga integritasnya.
3. **Komunikasi & Antarmuka (API Specification)**: Bagaimana data dipertukarkan antar subsistem dan klien.
4. **Keamanan & Otorisasi (Security Design)**: Bagaimana batasan akses, otentikasi, dan perlindungan aset data ditegakkan.

---

## 2. C4 Model untuk Visualisasi Arsitektur

C4 Model menyederhanakan arsitektur perangkat lunak menjadi peta visual berjenjang yang mudah dipahami oleh pengembang dan dapat dirender langsung di Markdown menggunakan Mermaid.

### 2.1 Tiga Tingkatan Utama C4 Model dalam Proyek:

1. **Level 1: System Context Diagram**
   - Menunjukkan sistem dalam lingkup makro: siapa pengguna utamanya dan sistem eksternal apa yang terhubung.
   - *Audiens:* Pengembang, Penguji, dan Project Owner.

2. **Level 2: Container Diagram**
   - Menunjukkan bentuk aplikasi fisik yang dapat dideploy secara independen (misal: Web Application, Single Page Application, Backend API Service, Database, In-memory Cache, Background Worker).
   - Menetapkan teknologi utama dan protokol komunikasi antarkontainer (misal: HTTPS/REST, gRPC, WebSocket).

3. **Level 3: Component Diagram**
   - Menunjukkan modul-modul internal di dalam sebuah kontainer (misal: *Auth Controller*, *Payment Service*, *User Repository*).
   - Setiap komponen dihubungkan langsung ke ID kebutuhan fungsional (`SRS-FNC-xxx`).

---

## 3. Standar Desain Database: 3NF & Crow's Foot ERD

Perancangan skema database pada `DATABASE_SCHEMA.md` wajib mematuhi:

1. **Normalisasi Relasional (3NF Baseline):**
   - **1NF (First Normal Form):** Tidak ada kolom bernilai jamak (*repeating groups*), nilai bersifat atomik, memiliki primary key unik.
   - **2NF (Second Normal Form):** Sudah 1NF dan seluruh atribut non-key bergantung penuh pada *primary key* (tidak ada dependensi parsial).
   - **3NF (Third Normal Form):** Sudah 2NF dan tidak ada dependensi transitif (kolom non-key tidak bergantung pada kolom non-key lainnya).
   - *Pengecualian Denormalisasi:* Boleh dilakukan secara sadar hanya untuk performa pembacaan tinggi (misal: *read-model caching*), namun harus dicatat alasannya.

2. **Visualisasi ERD (Crow's Foot Notation):**
   - Menggunakan diagram Mermaid `erDiagram` dengan relasi yang terdefinisi tegas (`||--o{` satu-ke-banyak, `||--||` satu-ke-satu, `}o--o{` banyak-ke-banyak).

3. **Kamus Data (Data Dictionary):**
   - Setiap tabel wajib menyertakan: Nama kolom, tipe data, nullable/non-null, default value, index, dan constraint referensial (*foreign key behavior: CASCADE / SET NULL / RESTRICT*).

---

## 4. Standar Desain API: OpenAPI (OAS 3.0) & RESTful RFC 7231

Perancangan kontrak API pada `API_SPECIFICATION.md` wajib mematuhi konvensi industri:

1. **Prinsip Naming Berorientasi Resource (Noun Plural):**
   - Gunakan kata benda jamak: `/api/v1/users`, `/api/v1/orders/{id}/items`.
   - Hindari mencantumkan kata kerja di URL (misal: JANGAN `/api/v1/getUser` atau `/api/v1/createOrder`). Gunakan HTTP verbs.

2. **Pemetaan HTTP Methods Baku:**
   - `GET` : Mengambil resource (Idempotent, Safe).
   - `POST` : Membuat resource baru.
   - `PUT` : Mengganti resource secara utuh.
   - `PATCH` : Memperbarui sebagian atribut resource.
   - `DELETE` : Menghapus resource.

3. **Penggunaan HTTP Status Code yang Konsisten:**
   - `200 OK` : Permintaan sukses dengan data kembali.
   - `201 Created` : Pembuatan resource baru berhasil.
   - `204 No Content` : Eksekusi berhasil tanpa payload kembali (misal: DELETE).
   - `400 Bad Request` : Validasi input klien gagal.
   - `401 Unauthorized` : Klien belum terotentikasi.
   - `403 Forbidden` : Klien terotentikasi namun tidak memiliki hak akses (RBAC).
   - `404 Not Found` : Resource tidak ditemukan.
   - `409 Conflict` : Terjadi benturan data (misal: email duplikat).
   - `500 Internal Server Error` : Kesalahan penanganan tak terduga pada server.

4. **Format Respon Seragam (*Standard Envelope / Error Schema*):**
   - Setiap respon sukses atau gagal mengikuti struktur JSON yang dapat diprediksi.

---

## 5. Standar Desain Keamanan: NIST RBAC & OWASP ASVS

Perancangan arsitektur keamanan pada `SECURITY_DESIGN.md` wajib mematuhi:

1. **NIST Role-Based Access Control (ANSI/INCITS 359-2004):**
   - Memisahkan pengguna (*Users*), peran (*Roles*), dan hak operasi (*Permissions*).
   - Menyediakan **Matriks Hak Akses (RBAC Matrix)** yang memetakan Roles terhadap Create/Read/Update/Delete (CRUD) pada setiap resource bisnis.

2. **Prinsip Pertahanan Berlapis (*Defense in Depth*):**
   - **Autentikasi:** Mekanisme verifikasi identitas (JWT, HTTP-Only Cookie Session, OAuth2).
   - **Otorisasi:** Middleware otorisasi di tingkat rute dan service layer.
   - **Perlindungan Data In-Transit:** Wajib HTTPS/TLS.
   - **Perlindungan Data At-Rest:** Hashing password dengan algoritma adaptif (Argon2id atau BCrypt), enkripsi kolom PII (*Personally Identifiable Information*).
   - **Mitigasi OWASP Top 10:** Sanitasi input dari SQLi, XSS, SSRF, dan proteksi CSRF.

---

## 6. Architectural Decision Records (ADR)

Setiap keputusan teknologi yang fundamental (misal: pemilihan database SQLite vs PostgreSQL, pemilihan framework, atau pola arsitektur Monolith vs Microservices) wajib didokumentasikan menggunakan format ADR ringkas:
- **Title & Status:** [Disetujui / Diusulkan]
- **Context:** Masalah teknis yang dihadapi dan kendala yang ada.
- **Decision:** Keputusan arsitektur yang diambil.
- **Consequences:** Keuntungan dan konsekuensi teknis (*trade-offs*) yang harus diterima.

