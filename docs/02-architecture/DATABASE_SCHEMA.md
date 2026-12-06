# Database Schema Specification

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Database Engine:** PostgreSQL 16 (Supabase Managed + Supavisor Pooler)  
**Standar Rekayasa:** Normalisasi Relasional 3NF & Crow's Foot ERD  
**Dokumen Arsitektur:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. DIAGRAM RELASI ENTITAS (ENTITY-RELATIONSHIP DIAGRAM - ERD)

```mermaid
erDiagram
    DISTRICTS ||--o{ VILLAGES : "memiliki banyak desa"
    VILLAGES ||--o{ CANDIDATES : "memiliki banyak calon"
    VILLAGES ||--o{ OPERATORS : "menugaskan operator khusus desa"
    VILLAGES ||--o{ TPS_SUBMISSIONS : "memiliki 1..20 TPS"
    OPERATORS ||--o{ TPS_SUBMISSIONS : "menginput suara TPS"
    ADMIN_PROFILES ||--o{ TPS_SUBMISSIONS : "memverifikasi atau mengoreksi"
    ADMIN_PROFILES ||--o{ SYSTEM_SETTINGS : "mengatur atau menutup jadwal"
    TPS_SUBMISSIONS ||--o{ TPS_VOTE_ENTRIES : "memiliki rincian suara per calon"
    CANDIDATES ||--o{ TPS_VOTE_ENTRIES : "menerima perolehan suara"

    DISTRICTS {
        uuid id PK
        varchar name UK
        timestamptz created_at
        timestamptz updated_at
    }

    VILLAGES {
        uuid id PK
        uuid district_id FK
        varchar name
        smallint tps_count
        timestamptz created_at
        timestamptz updated_at
    }

    CANDIDATES {
        uuid id PK
        uuid village_id FK
        smallint ballot_number
        varchar full_name
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ADMIN_PROFILES {
        uuid id PK
        varchar full_name
        varchar role
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    SYSTEM_SETTINGS {
        uuid id PK
        boolean singleton_key UK
        date election_date
        varchar election_start_time
        boolean is_manually_closed
        timestamptz closed_at
        uuid closed_by FK
        varchar operator_auth_mode
        uuid updated_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    OPERATORS {
        uuid id PK
        varchar full_name
        uuid village_id FK
        smallint tps_number
        varchar username UK
        text password_hash
        varchar operator_code UK
        text pin_hash
        text magic_token_hash UK
        integer token_version
        varchar active_session_id
        timestamptz active_session_expires_at
        integer duplicate_login_attempts
        timestamptz last_duplicate_login_at
        varchar last_duplicate_login_ip
        timestamptz spam_locked_at
        text spam_lock_reason
        smallint failed_attempts
        timestamptz locked_until
        boolean is_active
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
    }

    TPS_SUBMISSIONS {
        uuid id PK
        uuid village_id FK
        smallint tps_number
        varchar status
        text c1_photo_path
        timestamptz c1_uploaded_at
        uuid operator_id FK
        varchar operator_name_snapshot
        timestamptz submitted_at
        uuid verified_by FK
        timestamptz verified_at
        text admin_notes
        boolean is_corrected_by_admin
        timestamptz created_at
        timestamptz updated_at
    }

    TPS_VOTE_ENTRIES {
        uuid id PK
        uuid submission_id FK
        uuid candidate_id FK
        integer votes
        timestamptz created_at
        timestamptz updated_at
    }

    AUDIT_LOGS {
        uuid id PK
        varchar actor_type
        uuid actor_id
        varchar actor_name
        varchar action
        varchar entity_type
        uuid entity_id
        jsonb payload
        inet ip_address
        timestamptz created_at
    }
```

---

## 2. DERAJAT NORMALISASI (3NF COMPLIANCE)

- **1NF (First Normal Form):** Seluruh kolom bernilai atomik dengan primary key bertipe `UUID`. Perolehan suara calon tidak lagi disimpan sebagai kolom statis berulang (`NOMOR URUT 1..5` seperti pada format spreadsheet `goole_form`), melainkan dinormalisasi ke baris relasional pada `tps_vote_entries` sehingga mendukung jumlah calon bervariasi per desa secara dinamis.
- **2NF (Second Normal Form):** Seluruh atribut non-key bergantung penuh pada primary key tunggal `id`. Entitas kecamatan dipisahkan ke tabel `districts` agar nama kecamatan tidak berulang di 77 baris desa.
- **3NF (Third Normal Form):** Tidak ada dependensi transitif antar kolom non-key pada tabel master maupun transaksi.
- **Catatan Denormalisasi Terkendali:** Kolom `operator_name_snapshot` pada tabel `tps_submissions` sengaja disimpan untuk menjaga keutuhan jejak historis nama penanggung jawab input di lapangan apabila akun operator dinonaktifkan atau diganti di masa mendatang.

---

## 3. KAMUS DATA (DATA DICTIONARY)

### 3.1 Tabel: `districts`
- **Deskripsi:** Menyimpan daftar kecamatan di Kabupaten Lombok Barat.

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik kecamatan |
| `name` | `VARCHAR(100)` | No | - | **UK** (`uq_districts_name`) | Nama kecamatan (misal: `Lingsar`) |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.2 Tabel: `villages`
- **Deskripsi:** Menyimpan daftar desa peserta Pilkades beserta jumlah TPS resmi per desa (1–20).

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik desa |
| `district_id` | `UUID` | No | - | **FK**, Index | Merujuk ke `districts.id` |
| `name` | `VARCHAR(120)` | No | - | **UK komposit** | Nama desa (unik dalam 1 kecamatan) |
| `tps_count` | `SMALLINT` | No | `1` | `CHECK (1..20)` | Jumlah TPS aktif pada desa (maksimal 20) |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.3 Tabel: `candidates`
- **Deskripsi:** Menyimpan daftar calon kepala desa beserta nomor urut resmi per desa.

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik calon |
| `village_id` | `UUID` | No | - | **FK**, Index | Merujuk ke `villages.id` |
| `ballot_number` | `SMALLINT` | No | - | **UK komposit**, `CHECK (> 0)` | Nomor urut calon (unik per `village_id`) |
| `full_name` | `VARCHAR(150)` | No | - | - | Nama lengkap dan gelar calon |
| `is_active` | `BOOLEAN` | No | `TRUE` | Index | Status keikutsertaan calon |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.4 Tabel: `admin_profiles`
- **Deskripsi:** Profil Admin sistem yang terhubung langsung ke akun terautentikasi pada `auth.users` Supabase.

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | - | **PK**, **FK** | Merujuk langsung ke `auth.users.id` |
| `full_name` | `VARCHAR(150)` | No | - | - | Nama lengkap Admin |
| `role` | `VARCHAR(20)` | No | `'ADMIN'` | `CHECK (role IN ('ADMIN'))` | Peran otoritas admin |
| `is_active` | `BOOLEAN` | No | `TRUE` | - | Penanda status aktif akun admin |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.5 Tabel: `system_settings`
- **Deskripsi:** Konfigurasi tunggal (*singleton*) untuk tanggal & jam mulai pelaksanaan Pilkades (WITA), status penutupan manual, dan mode akses Operator yang sedang aktif.

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier pengaturan |
| `singleton_key` | `BOOLEAN` | No | `TRUE` | **UK**, `CHECK (singleton_key = TRUE)` | Menjamin tepat 1 baris konfigurasi aktif |
| `election_date` | `DATE` | Yes | `NULL` | - | Tanggal pelaksanaan Pilkades acuan WITA |
| `election_start_time` | `VARCHAR(5)` | No | `'14:00'` | `CHECK (HH:MM)` | Jam mulai penghitungan suara acuan WITA (default `14:00`) |
| `is_manually_closed` | `BOOLEAN` | No | `FALSE` | - | Status kunci manual oleh Admin |
| `closed_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu penutupan manual (UTC) |
| `closed_by` | `UUID` | Yes | `NULL` | **FK**, Index | Merujuk ke `admin_profiles.id` |
| `operator_auth_mode` | `VARCHAR(20)` | No | `'PIN'` | `CHECK IN ('PASSWORD','PIN','MAGIC_LINK','ALL')` | Mode autentikasi Operator yang aktif |
| `updated_by` | `UUID` | Yes | `NULL` | **FK**, Index | Admin terakhir pengubah pengaturan |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.6 Tabel: `operators`
- **Deskripsi:** Menyimpan akun dan 3 jenis kredensial terintegrasi untuk Operator lapangan (Password, PIN, dan Magic Link Token).

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik operator |
| `full_name` | `VARCHAR(150)` | No | - | - | Nama operator penanggung jawab |
| `village_id` | `UUID` | Yes | `NULL` | **FK**, **UK komposit**, Index | Jika diisi, operator ditugaskan pada desa terkait; `NULL` = lintas desa |
| `tps_number` | `SMALLINT` | Yes | `NULL` | **UK komposit**, `CHECK (1..20)` | Jika diisi bersama `village_id`, operator dikunci khusus untuk 1 nomor TPS (`1..tps_count`); `NULL` = semua TPS di desa |
| `username` | `VARCHAR(60)` | Yes | `NULL` | **UK** | Username untuk mode `PASSWORD` |
| `password_hash` | `TEXT` | Yes | `NULL` | - | Hash `bcrypt` password operator |
| `operator_code` | `VARCHAR(30)` | Yes | `NULL` | **UK** | Kode pendek operator untuk mode `PIN` |
| `pin_hash` | `TEXT` | Yes | `NULL` | - | Hash `bcrypt` PIN 6 digit operator |
| `magic_token_hash` | `TEXT` | Yes | `NULL` | **UK** | Hash `SHA-256` token URL khusus (`MAGIC_LINK`) |
| `token_version` | `INTEGER` | No | `1` | - | Versi sesi untuk pencabutan sesi seketika |
| `active_session_id` | `VARCHAR(64)` | Yes | `NULL` | - | ID sesi aktif tunggal yang sedang memegang cookie `pilkades_op_session` |
| `active_session_expires_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu kedaluwarsa sesi aktif tunggal (12 jam sejak login) |
| `duplicate_login_attempts` | `INTEGER` | No | `0` | Index | Jumlah percobaan login ganda yang ditolak selama sesi lain aktif |
| `last_duplicate_login_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu percobaan login ganda terakhir |
| `last_duplicate_login_ip` | `VARCHAR(64)` | Yes | `NULL` | - | Alamat IP percobaan login ganda terakhir |
| `spam_locked_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu akun dibekukan otomatis oleh sistem (*Auto-Lock Spam*) |
| `spam_lock_reason` | `TEXT` | Yes | `NULL` | - | Alasan pembekuan otomatis (spam draft / unggah C1 berlebih) |
| `failed_attempts` | `SMALLINT` | No | `0` | - | Penghitung gagal login beruntun |
| `locked_until` | `TIMESTAMPTZ` | Yes | `NULL` | - | Batas waktu penguncian sementara brute-force |
| `is_active` | `BOOLEAN` | No | `TRUE` | Index | Status aktif kredensial operator |
| `last_login_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu masuk terakhir (UTC) |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.7 Tabel: `tps_submissions`
- **Deskripsi:** Header rekapitulasi suara unik per TPS per desa, menyimpan status alur kerja, path bukti Form C1, dan jejak verifikasi Admin.

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik rekaman TPS |
| `village_id` | `UUID` | No | - | **FK**, **UK komposit** | Merujuk ke `villages.id` |
| `tps_number` | `SMALLINT` | No | - | **UK komposit**, `CHECK (1..20)` | Nomor TPS (unik bersama `village_id`) |
| `status` | `VARCHAR(30)` | No | `'DRAFT'` | Index, `CHECK IN ('DRAFT','MENUNGGU_VERIFIKASI','TERVERIFIKASI')` | Status siklus hidup rekap TPS |
| `c1_photo_path` | `TEXT` | Yes | `NULL` | - | Path objek pada bucket privat `c1-evidences` |
| `c1_uploaded_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu terakhir unggah foto C1 (UTC) |
| `operator_id` | `UUID` | Yes | `NULL` | **FK**, Index | Merujuk ke `operators.id` |
| `operator_name_snapshot` | `VARCHAR(150)` | No | - | - | Snapshot nama operator saat input/submit |
| `submitted_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu Operator menekan Submit Final (UTC) |
| `verified_by` | `UUID` | Yes | `NULL` | **FK**, Index | Merujuk ke `admin_profiles.id` |
| `verified_at` | `TIMESTAMPTZ` | Yes | `NULL` | - | Waktu verifikasi Admin (UTC) |
| `admin_notes` | `TEXT` | Yes | `NULL` | - | Catatan verifikasi atau alasan koreksi Admin |
| `is_corrected_by_admin` | `BOOLEAN` | No | `FALSE` | - | Penanda apakah suara/C1 pernah dikoreksi Admin |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.8 Tabel: `tps_vote_entries`
- **Deskripsi:** Rincian perolehan suara setiap calon pada satu rekaman `tps_submissions`.

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik rincian suara |
| `submission_id` | `UUID` | No | - | **FK**, **UK komposit** | Merujuk ke `tps_submissions.id` |
| `candidate_id` | `UUID` | No | - | **FK**, **UK komposit** | Merujuk ke `candidates.id` |
| `votes` | `INTEGER` | No | `0` | `CHECK (votes >= 0)` | Jumlah perolehan suara calon ($\ge 0$) |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembuatan data (UTC) |
| `updated_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | - | Waktu pembaruan terakhir (UTC) |

### 3.9 Tabel: `audit_logs`
- **Deskripsi:** Jejak audit *append-only* untuk seluruh aksi penting (login gagal/sukses, perubahan pengaturan, submit final, verifikasi, dan koreksi suara/C1).

| Nama Kolom | Tipe Data | Nullable | Default | Index / Key | Deskripsi |
|---|---|---|---|---|---|
| `id` | `UUID` | No | `gen_random_uuid()` | **PK** | Identifier unik log |
| `actor_type` | `VARCHAR(20)` | No | - | Index | `'ADMIN'`, `'OPERATOR'`, atau `'SYSTEM'` |
| `actor_id` | `UUID` | Yes | `NULL` | Index | ID aktor pelaksana |
| `actor_name` | `VARCHAR(150)` | No | - | - | Nama aktor saat aksi dilakukan |
| `action` | `VARCHAR(60)` | No | - | Index | Jenis aksi (misal: `TPS_SUBMIT_FINAL`, `ADMIN_CORRECT_TALLY`) |
| `entity_type` | `VARCHAR(40)` | No | - | - | Nama entitas terdampak (misal: `tps_submissions`) |
| `entity_id` | `UUID` | Yes | `NULL` | Index | ID entitas terdampak |
| `payload` | `JSONB` | No | `'{}'::jsonb` | **GIN Index** | Ringkasan perubahan (dilarang menyimpan password/PIN/raw token) |
| `ip_address` | `INET` | Yes | `NULL` | - | Alamat IP pengirim request |
| `created_at` | `TIMESTAMPTZ` | No | `CURRENT_TIMESTAMP` | Index | Waktu kejadian (UTC) |

---

## 4. DATABASE VIEWS REKAPITULASI (READ MODEL)

1. **`v_village_candidate_recap`:** Menggabungkan `candidates`, `villages`, `districts`, `tps_vote_entries`, dan `tps_submissions` untuk menghitung per calon per desa:
   - `verified_votes`: `SUM(votes) FILTER (WHERE status = 'TERVERIFIKASI')`
   - `provisional_votes`: `SUM(votes) FILTER (WHERE status IN ('DRAFT', 'MENUNGGU_VERIFIKASI'))` (otomatis bernilai `0` apabila seluruh TPS sudah berstatus `TERVERIFIKASI`; `total_votes` pada layer aplikasi dihitung sebagai `verified_votes + provisional_votes`)
2. **`v_village_progress_summary`:** Menghitung progres TPS per desa:
   - `tps_count`: jumlah TPS resmi desa (`1..20`)
   - `draft_tps_count`, `pending_tps_count`, `verified_tps_count`
   - `is_final_valid`: `BOOLEAN` bernilai `TRUE` hanya jika `verified_tps_count = tps_count` dan `tps_count > 0`.

---

## 5. INTEGRITAS REFERENSIAL, INDEXING, & KEAMANAN RLS

### 5.1 Kebijakan Foreign Key (*Referential Integrity*)
- `ON DELETE RESTRICT`: `villages.district_id`, `candidates.village_id`, `tps_submissions.village_id`, `tps_vote_entries.candidate_id` (mencegah penghapusan desa/calon yang sudah memiliki data suara).
- `ON DELETE SET NULL`: `tps_submissions.operator_id`, `tps_submissions.verified_by`, `operators.village_id`, `system_settings.closed_by`, `system_settings.updated_by`.
- `ON DELETE CASCADE`: `tps_vote_entries.submission_id`, `admin_profiles.id`.

### 5.2 Strategi Indexing & Optimasi Query
- **Indeks Unik Bisnis:**
  - `uq_districts_name` pada `districts(name)`
  - `uq_villages_district_name` pada `villages(district_id, name)`
  - `uq_candidates_village_ballot` pada `candidates(village_id, ballot_number)`
  - `uq_tps_submissions_village_tps` pada `tps_submissions(village_id, tps_number)`
  - `uq_tps_vote_entries_sub_cand` pada `tps_vote_entries(submission_id, candidate_id)`
  - `uq_operators_username`, `uq_operators_code`, `uq_operators_magic_token`
- **Indeks Wajib Foreign Key:**
  - `idx_villages_district_id` pada `villages(district_id)`
  - `idx_candidates_village_id` pada `candidates(village_id)`
  - `idx_operators_village_id` pada `operators(village_id)`
  - `idx_tps_submissions_village_id` pada `tps_submissions(village_id)`
  - `idx_tps_submissions_operator_id` pada `tps_submissions(operator_id)`
  - `idx_tps_submissions_verified_by` pada `tps_submissions(verified_by)`
  - `idx_tps_vote_entries_submission_id` pada `tps_vote_entries(submission_id)`
  - `idx_tps_vote_entries_candidate_id` pada `tps_vote_entries(candidate_id)`
  - `idx_system_settings_closed_by`, `idx_system_settings_updated_by`
- **Indeks Komposit, Parsial & JSONB:**
  - `idx_tps_submissions_village_status` pada `tps_submissions(village_id, status)`
  - `idx_tps_submissions_pending` (*Partial Index*): `ON tps_submissions(submitted_at DESC) WHERE status = 'MENUNGGU_VERIFIKASI'`
  - `idx_audit_logs_payload_gin` (*GIN Index*): `ON audit_logs USING GIN (payload jsonb_path_ops)`
  - `idx_audit_logs_created_at` pada `audit_logs(created_at DESC)`

### 5.3 Kebijakan Row Level Security (RLS) & Storage Supabase
- **Aktivasi Wajib:** Seluruh 9 tabel di schema `public` wajib mengaktifkan `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`.
- **Akses Publik (`anon`):** Dilarang membaca langsung tabel sensitif (`operators`, `admin_profiles`, `audit_logs`, `tps_submissions` mentah). Publik hanya diizinkan membaca data master non-sensitif (`districts`, `villages`, `candidates`) dan agregat rekap via View/RPC/Server Component terkontrol (tanpa mengekspos `c1_photo_path` atau kredensial).
- **Akses Admin (`authenticated` + cek `admin_profiles.is_active`):** Memiliki izin `SELECT`, `INSERT`, `UPDATE`, `DELETE` sesuai batasan referensial.
- **Akses Mutasi Operator:** Dieksekusi melalui Next.js API Route Handlers setelah memvalidasi cookie `pilkades_op_session`, status `is_active`, dan aturan jadwal WITA sebelum memanggil *Server-Only Supabase Client*.
- **Bucket Storage `c1-evidences`:** Dikonfigurasi `public = false` (*Private Bucket*); pembacaan oleh Admin hanya melalui *Signed URL* (masa berlaku 300 detik).
