# Knowledge Base: Standar Arsitektur, Keamanan, Migrasi & Audit PostgreSQL
**Teknologi:** PostgreSQL (v15+ / v16+ LTS) & Modern ORM (Drizzle / Prisma)  
**Tujuan:** Panduan operasional baku perancangan skema di **Stage 2 (Architecture)**, inisialisasi koneksi di **Stage 4 (Setup)**, konvensi koding aman & migrasi di **Stage 5 (Development)**, mitigasi celah keamanan database (SQLi, kebocoran data UU PDP, otorisasi BSSN), serta indikator audit database di **Stage 6 (QA & Testing)**.

---

## 1. PRINSIP DASAR & KONVENSI PERANCANGAN SKEMA (STAGE 2)

### 1.1 Standar Konvensi Penamaan (Naming Conventions)
Untuk memastikan konsistensi kode dan kompatibilitas query SQL:
- **Tabel:** Gunakan huruf kecil jamak (*lowercase plural*) dengan pemisah garis bawah (*snake_case*). Contoh: `users`, `audit_logs`, `payment_transactions`.
- **Kolom:** Gunakan *snake_case*. Contoh: `first_name`, `created_at`, `is_active`.
- **Primary Key:** Wajib diberi nama tunggal `id`.
- **Foreign Key:** Wajib menggunakan pola `[nama_tabel_tunggal]_id`. Contoh: `user_id`, `order_id`.
- **Indeks (Indexes):**
  - Index biasa: `idx_[nama_tabel]_[nama_kolom]` (Contoh: `idx_users_email`).
  - Unique index: `uq_[nama_tabel]_[nama_kolom]` (Contoh: `uq_users_username`).
  - Foreign key index: `fk_[nama_tabel]_[kolom_fk]` (Contoh: `fk_orders_user_id`).

### 1.2 Standar Tipe Data Baku PostgreSQL
| Kebutuhan Data | Tipe Data Wajib | Larangan / Anti-Pattern | Catatan Rekayasa |
|---|---|---|---|
| **Primary Key** | `UUID` (UUIDv7 atau UUIDv4) | `SERIAL` / `INT` (Auto-increment) | UUIDv7 lebih direkomendasikan karena *time-ordered* sehingga tidak memicu fragmentasi B-Tree index. Hindari auto-increment integer untuk tabel publik agar terhindar dari *ID enumeration attack*. |
| **Waktu & Tanggal** | `TIMESTAMPTZ` (Timestamp with time zone) | `TIMESTAMP` (tanpa timezone) | Seluruh timestamp disimpan dalam format UTC. Konversi ke zona waktu lokal (WIB/WITA/WIT) dilakukan pada layer presentasi. |
| **Nilai Finansial / Uang** | `NUMERIC(15, 2)` atau `DECIMAL` | `FLOAT`, `REAL`, `DOUBLE` | Tipe *floating-point* memiliki kelemahan presisi pecahan (*rounding error*) yang fatal untuk audit keuangan. |
| **Status / Pilihan Tetap** | `VARCHAR(30)` dengan `CHECK constraint` atau `ENUM` | `INT` / magic numbers | Penggunaan text/enum dengan batas nilai eksplisit membuat database *self-documenting* dan mencegah data korup. |
| **Data Dokumen Fleksibel** | `JSONB` | `JSON` atau `TEXT` | `JSONB` disimpan dalam format biner yang mendukung indexing (GIN), validasi integritas sintaks, dan pemrosesan query ekspresif. |
| **Boolean** | `BOOLEAN` dengan default eksplisit (`DEFAULT FALSE`) | `TINYINT(1)` / `CHAR(1)` | Pastikan selalu menyertakan default value untuk mencegah nilai ambigu `NULL`. |

### 1.3 Kolom Audit Standar (Mandatory Audit Columns)
Setiap tabel entitas utama wajib memiliki 3 kolom jejak audit:
```sql
created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
deleted_at TIMESTAMPTZ NULL -- Hanya jika menerapkan soft-delete
```

---

## 2. PANDUAN SETUP & ARSITEKTUR KONEKSI (STAGE 4 SETUP)

### 2.1 Manajemen Koneksi & Connection Pooling (Kritis untuk Serverless & Next.js)
Dalam arsitektur modern (seperti Next.js Server Components, Server Actions, atau containerized Node.js), setiap pemanggilan fungsi dapat membuka koneksi database baru. Jika tidak dibatasi, PostgreSQL akan mengalami *connection exhaustion* (`FATAL: remaining connection slots are reserved`).

**Aturan Arsitektur Koneksi:**
1. **Wajib Menggunakan Connection Pooler (PgBouncer / Supabase Pooler / Neon Proxy):**
   - Mode Pooling: `Transaction Mode` (Port biasanya `6543` pada cloud providers).
   - Mode Direct: Hanya digunakan untuk mengeksekusi migrasi skema (Port `5432`).
2. **Pengaturan Batas Koneksi Aplikasi:**
   - Batasi `max_connections` per instans aplikasi (misal: `connection_limit=10` pada ORM).
   - Pasang parameter timeout yang ketat: `connect_timeout=10` dan `idle_timeout=20`.

### 2.2 Template Environment Variables Baku
Agent wajib mengonfigurasi pemisahan URL koneksi database di `.env.example`:
```bash
# Koneksi pooled untuk transaksi aplikasi (Runtime Server Actions / API)
DATABASE_URL="postgresql://[app_user]:[password]@[host]:6543/[database]?pgbouncer=true&sslmode=require"

# Koneksi langsung (Direct) khusus untuk eksekusi migrasi skema (DDL)
DIRECT_URL="postgresql://[migration_user]:[password]@[host]:5432/[database]?sslmode=require"
```

---

## 3. STANDAR OPERASIONAL MIGRASI SKEMA (STAGE 5 DEVELOPMENT)

> ⚠️ **ATURAN MUTLAK AGENT (PROTECTED ACTION):**  
> Mengubah skema database di lingkungan staging atau produksi yang sudah memiliki data adalah **Tindakan Dilindungi (Protected Action)**. Agent dilarang menjalankan migrasi destruktif tanpa konfirmasi eksplisit User.

### 3.1 Prinsip Migrasi Tanpa Downtime (*Zero-Downtime Migrations*)
1. **Pola Expand and Contract (Dilarang Langsung Rename/Drop):**
   - **Fase 1 (Expand):** Tambahkan kolom baru (`ADD COLUMN new_col`), biarkan kolom lama tetap ada.
   - **Fase 2 (Migrate Data):** Salin data dari kolom lama ke kolom baru via background script.
   - **Fase 3 (Contract):** Setelah seluruh aplikasi menggunakan kolom baru, hapus kolom lama pada rilis terpisah.
2. **Menambahkan Kolom Non-Null:**
   - Dilarang menjalankan `ALTER TABLE t ADD COLUMN c VARCHAR NOT NULL;` pada tabel besar tanpa `DEFAULT`.
   - Pola aman: Tambahkan kolom sebagai *nullable* dengan *default value*, isi data bertahap, baru tetapkan constraint `NOT NULL`.
3. **Membuat Indeks pada Tabel Produksi:**
   - Wajib menggunakan klausul `CREATE INDEX CONCURRENTLY` agar PostgreSQL tidak mengunci operasi penulisan (*write lock*) pada tabel selama pembentukan indeks.

### 3.2 Alur Kerja ORM Terpilih

#### Opsi A: Menggunakan Drizzle ORM (Direkomendasikan untuk Next.js / TypeScript)
```bash
# 1. Menghasilkan file SQL migrasi berdasarkan perubahan schema.ts
pnpm drizzle-kit generate

# 2. Menerapkan migrasi ke database (menggunakan DIRECT_URL)
pnpm drizzle-kit migrate

# 3. Memeriksa konsistensi skema
pnpm drizzle-kit check
```

#### Opsi B: Menggunakan Prisma ORM
```bash
# 1. Menghasilkan client setelah modifikasi schema.prisma
pnpm prisma generate

# 2. Membuat file migrasi baru di development
pnpm prisma migrate dev --name deskripsi_perubahan

# 3. Menerapkan migrasi di lingkungan staging/production (Non-interaktif)
pnpm prisma migrate deploy
```

---

## 4. BENTENG PERTAHANAN KEAMANAN & KEPATUHAN REGULASI

### 4.1 Prinsip Hak Akses Terendah (*Principle of Least Privilege* - ISO 27001 Annex A.8)
**DILARANG KERAS** menggunakan superuser `postgres` sebagai kredensial koneksi aplikasi di runtime. Sistem wajib memisahkan minimal 2 peran:

1. **Role Migrator (DDL):**
   - Digunakan hanya saat proses build / deployment migrasi skema.
   - Memiliki hak `CREATE`, `ALTER`, `DROP` pada schema yang bersangkutan.
2. **Role Aplikasi (DML):**
   - Digunakan oleh aplikasi di runtime.
   - Hanya memiliki hak `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
   - Dilarang keras memiliki hak `DROP TABLE` atau `TRUNCATE`.

```sql
-- Skrip Inisialisasi Role Aplikasi Aman:
CREATE ROLE app_user WITH LOGIN PASSWORD 'strong_password_here';
GRANT CONNECT ON DATABASE production_db TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
```

### 4.2 Enkripsi Jalur Komunikasi (*Data in Transit* - BSSN SPBE No. 4/2021)
- Seluruh koneksi ke database wajib menggunakan enkripsi TLS/SSL.
- Nilai parameter koneksi: `sslmode=require` (atau `sslmode=verify-full` pada infrastruktur berkeamanan tinggi dengan custom CA).

### 4.3 Perlindungan Data Pribadi & Sensitif (*Data at Rest* - UU No. 27/2022 PDP)
Mengacu pada Pasal 35 & 39 UU PDP, pengendali data pribadi wajib mencegah akses yang tidak sah:
1. **Hashing Kredensial:** Password wajib di-hash menggunakan algoritma modern:
   - `Argon2id` (sangat direkomendasikan).
   - `bcrypt` dengan work factor minimal 12.
   - **Dilarang keras:** MD5, SHA1, SHA256/512 polos tanpa salt.
2. **Enkripsi Data Pribadi Spesifik (Field-Level Encryption):**
   - Data seperti Nomor Induk Kependudukan (NIK), nomor kartu pembayaran, dan riwayat kesehatan tidak boleh disimpan dalam bentuk teks polos (*plain text*).
   - Enkripsi dilakukan di layer aplikasi menggunakan algoritma **AES-256-GCM** sebelum disimpan ke database, atau menggunakan modul `pgcrypto` (`pgp_sym_encrypt`).
3. **Masking Data pada Log & Backup:**
   - Kolom sensitif wajib disamarkan (*masked*) pada level query atau log aplikasi.

### 4.4 Mitigasi SQL Injection (OWASP A03 / MITRE CWE-89)
1. **Parameterized Queries Mutlak:** Seluruh interaksi database wajib menggunakan parameter binding atau query builder ORM.
2. **Dilarang Keras String Concatenation:**
   ```typescript
   // ❌ SANGAT BERBAHAYA (SQL Injection Celah Kritis)
   db.execute(`SELECT * FROM users WHERE email = '${email}'`);

   // ✅ AMAN (Parameterized Query)
   db.execute(sql`SELECT * FROM users WHERE email = ${email}`);
   ```

---

## 5. STRATEGI INDEXING & OPTIMASI QUERY

### 5.1 Wajib Index pada Kolom Foreign Key
PostgreSQL **TIDAK** otomatis membuat indeks pada kolom *Foreign Key*. Tanpa indeks FK, setiap operasi `DELETE` atau `UPDATE` pada tabel induk akan memicu *Sequential Scan* penuh pada tabel anak:
```sql
-- Wajib dijalankan untuk setiap relasi foreign key:
CREATE INDEX idx_orders_user_id ON orders(user_id);
```

### 5.2 Strategi Indeks Komposit (*Composite Index*)
Saat membuat indeks pada beberapa kolom sekaligus, perhatikan aturan *Leftmost Prefix*:
- Jika query sering memfilter `WHERE organization_id = ? AND status = ? ORDER BY created_at DESC`:
```sql
CREATE INDEX idx_org_status_created ON documents(organization_id, status, created_at DESC);
```

### 5.3 Indeks untuk Pencarian Parsial & Teks
- **Pencarian Kasus Tertentu (*Partial Index*):** Menghemat ruang disk dan mempercepat write.
  ```sql
  -- Hanya mengindeks transaksi yang masih menggantung (pending)
  CREATE INDEX idx_pending_orders ON orders(created_at) WHERE status = 'PENDING';
  ```
- **Pencarian Teks & Dokumen JSONB:** Gunakan indeks **GIN (Generalized Inverted Index)**:
  ```sql
  CREATE INDEX idx_audit_payload ON audit_logs USING GIN (payload jsonb_path_ops);
  ```

---

## 6. PROTOKOL BACKUP & PEMULIHAN BENCANA (ISO 27001 & BSSN SPBE)

1. **Jadwal Pencadangan Otomatis:**
   - *Daily Snapshot / Full Dump:* Menggunakan `pg_dump` dengan kompresi direktori setiap hari di luar jam sibuk.
   - *Point-in-Time Recovery (PITR):* Mengaktifkan *Write-Ahead Logging (WAL) archiving* untuk memungkinkan pemulihan ke menit sebelum insiden terjadi.
2. **RPO & RTO Target:**
   - **RPO (Recovery Point Objective):** Maksimal 1 jam kehilangan data transaksi.
   - **RTO (Recovery Time Objective):** Layanan database harus pulih dalam waktu maksimal 4 jam setelah insiden.
3. **Uji Coba Pemulihan (*Restore Drills*):**
   - File cadangan wajib diuji coba proses *restore*-nya secara berkala (minimal 1 kali per semester) pada lingkungan pengujian terisolasi untuk membuktikan integritas file backup.

---

## 7. INDIKATOR AUDIT DATABASE DI STAGE 6 (QA & TESTING)

Saat mengeksekusi pengujian di **Stage 6 (QA & Testing)**, Agent wajib menjalankan checklist audit database berikut dan mencatat hasilnya di `QA_REPORT.md`:

### 7.1 Checklist Verifikasi Terminal
| Item Uji | Perintah / Metode Verifikasi | Kriteria Lolos (Pass) |
|---|---|---|
| **Status Migrasi** | `pnpm drizzle-kit check` atau `pnpm prisma migrate status` | Seluruh migrasi terverifikasi, 0 pending migrations, tidak ada drift schema. |
| **Koneksi SSL** | Periksa parameter koneksi di runtime | Menolak koneksi unencrypted (`sslmode=require` aktif). |
| **Uji Hak Akses Role** | Uji coba query DDL menggunakan user aplikasi | Menghasilkan error `permission denied` jika user runtime mencoba `DROP` atau `ALTER`. |
| **Pencegahan SQLi** | Test suite otomatis dengan input malicious (`' OR '1'='1`) | Seluruh input diperlakukan sebagai literal string, 0 kebocoran data. |
| **Audit Foreign Key Index** | Eksekusi script pengecekan unindexed FK | Seluruh kolom Foreign Key memiliki indeks pendukung. |

### 7.2 Query Audit Mendeteksi Unindexed Foreign Keys di PostgreSQL
Agent dapat menjalankan query diagnostik berikut untuk menemukan relasi yang belum diindeks:
```sql
SELECT
    c.conrelid::regclass AS table_name,
    string_agg(a.attname, ', ') AS fk_columns,
    c.conname AS constraint_name
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
WHERE c.contype = 'f'
  AND NOT EXISTS (
      SELECT 1
      FROM pg_index i
      WHERE i.indrelid = c.conrelid
        AND c.conkey = i.indkey[0:(array_length(c.conkey, 1) - 1)]
  )
GROUP BY c.conrelid, c.conname;
```
*Hasil yang diharapkan: 0 baris (seluruh foreign key sudah memiliki indeks).*

---

## 8. INTEGRASI DENGAN AGENT INSTRUCTIONS (`AGENTS.md`)
Bila proyek menggunakan PostgreSQL, Agent wajib mematuhi panduan ini pada setiap tahap:
1. **Stage 2:** Pastikan tipe data pada `DATABASE_SCHEMA.md` mematuhi Subbab 1.2 di atas.
2. **Stage 4:** Pastikan koneksi menggunakan connection pooler dan environment variable terpisah (Subbab 2.2).
3. **Stage 5:** Selalu buat migration script bertahap dan dilarang menjalankan migrasi destruktif tanpa konfirmasi User (Subbab 3.1).
4. **Stage 6:** Jalankan audit status migrasi dan unindexed FK sebelum menyatakan status pengujian selesai (Subbab 7.1).
