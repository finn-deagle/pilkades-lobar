# Database Schema Specification

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Database Engine:** [PostgreSQL / MySQL / SQLite / MongoDB]  
**Standar Rekayasa:** Normalisasi Relasional 3NF & Crow's Foot ERD  
**Dokumen Arsitektur:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. DIAGRAM RELASI ENTITAS (ENTITY-RELATIONSHIP DIAGRAM - ERD)

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "relasi satu ke banyak"
    ENTITY_A {
        string id PK "Identifier unik"
        string field_name "Keterangan field"
        datetime created_at "Timestamp pembuatan"
    }
    ENTITY_B {
        string id PK "Identifier unik"
        string entity_a_id FK "Foreign key ke ENTITY_A"
        string details "Detail informasi"
    }
```

---

## 2. DERAJAT NORMALISASI (3NF COMPLIANCE)

- **1NF (First Normal Form):** Seluruh kolom bernilai atomik dan memiliki primary key unik.
- **2NF (Second Normal Form):** Seluruh atribut non-key bergantung penuh pada primary key (tidak ada dependensi parsial).
- **3NF (Third Normal Form):** Tidak ada dependensi transitif antar kolom non-key.
- **Catatan Denormalisasi:** [Jelaskan jika ada tabel/kolom yang sengaja didenormalisasi demi performa read cache].

---

## 3. KAMUS DATA (DATA DICTIONARY)

### 3.1 Tabel: `[nama_tabel_1]`
- **Deskripsi:** [Fungsi dan peran tabel dalam domain bisnis]
- **Tabel Relasi:** [Relasi dengan tabel lain jika ada]

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `VARCHAR(36)` / `UUID` | No | UUIDv4 | **PK** | Identifier unik rekaman data |
| `name` | `VARCHAR(100)` | No | - | Index | Nama entitas |
| `status` | `VARCHAR(20)` | No | `'ACTIVE'` | Index | Status entitas |
| `created_at` | `TIMESTAMP` | No | `NOW()` | - | Waktu data dibuat |
| `updated_at` | `TIMESTAMP` | No | `NOW()` | - | Waktu data terakhir diperbarui |

### 3.2 Tabel: `[nama_tabel_2]`
- **Deskripsi:** [Fungsi dan peran tabel]

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `VARCHAR(36)` / `UUID` | No | UUIDv4 | **PK** | Identifier unik |
| `tabel_1_id` | `VARCHAR(36)` | No | - | **FK** | Foreign key merujuk ke `[nama_tabel_1].id` |
| `created_at` | `TIMESTAMP` | No | `NOW()` | - | Waktu rekaman dibuat |

---

## 4. INTEGRITAS REFERENSIAL & INDEXING

### 4.1 Kebijakan Foreign Key (*Referential Integrity*)
- `ON DELETE RESTRICT` : [Tabel/relasi yang dilarang dihapus jika masih memiliki data anak].
- `ON DELETE CASCADE` : [Tabel data turunan yang otomatis terhapus bersama induknya].

### 4.2 Strategi Indexing & Optimasi Query
- **Indeks Utama (Primary Indexes):** Seluruh kolom `id` diindeks otomatis.
- **Indeks Pencarian (Search Indexes):** Kolom yang sering dijadikan filter atau `WHERE clause`.
- **Indeks Unik (Unique Indexes):** Kolom unik bisnis (misal: `email`, `kode_unik`).

