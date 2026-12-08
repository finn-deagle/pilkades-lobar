# API Specification (RESTful OAS 3.0 Standard)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi API:** v1  
**Base URL:** `/api/v1`  
**Format Payload:** `application/json` (UTF-8) dan `multipart/form-data` (khusus unggah foto Form C1)  
**Dokumen Arsitektur:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. STANDAR & KONVENSI API

1. **Penamaan Rute:** Berorientasi sumber daya (*Resource-Oriented*) di bawah `/api/v1/{domain}/{resource}`.
2. **Autentikasi & Sesi:**
   - **Publik (`/api/v1/public/*`):** Akses *read-only* tanpa autentikasi.
   - **Operator (`/api/v1/operator/*`):** Wajib menyertakan cookie `pilkades_op_session` (`HttpOnly; Secure; SameSite=Lax`).
   - **Admin (`/api/v1/admin/*`):** Wajib menyertakan cookie sesi **Supabase Auth** (`@supabase/ssr`) milik akun aktif di `admin_profiles`.
3. **Format Envelope Respon Standar:**
   - **Respon Sukses:**
     ```json
     {
       "success": true,
       "data": {},
       "message": "Operasi berhasil"
     }
     ```
   - **Respon Gagal / Error:**
     ```json
     {
       "success": false,
       "error": {
         "code": "VALIDATION_ERROR",
         "message": "Deskripsi kesalahan yang ramah pengguna",
         "details": []
       }
     }
     ```
4. **Kode Error Bisnis Baku:**
   - `VALIDATION_ERROR` (400): Input tidak lolos skema Zod atau format/ukuran file tidak valid.
   - `C1_PHOTO_REQUIRED` (400): Submit Final ditolak karena foto Form C1 belum diunggah.
   - `UNAUTHORIZED` (401): Sesi tidak ditemukan, kedaluwarsa, atau kredensial salah.
   - `FORBIDDEN` (403): Peran tidak memiliki izin atau Operator mencoba mengakses desa di luar wilayah tugasnya.
   - `INVALID_AUTH_MODE` (403): Metode login yang dikirim tidak diaktifkan pada `system_settings.operator_auth_mode`.
   - `SCHEDULE_LOCKED` (403): Tanggal hari ini (WITA) $\neq$ `election_date` atau `is_manually_closed = true`.
   - `TPS_ALREADY_SUBMITTED` (409): TPS berstatus `MENUNGGU_VERIFIKASI` atau `TERVERIFIKASI` sehingga terkunci bagi Operator.
   - `DUPLICATE_RESOURCE` (409): Nomor urut calon atau nama desa ganda dalam satu wilayah.
   - `ACCOUNT_LOCKED` (429): Terlalu banyak percobaan login gagal (brute-force protection).

---

## 2. DAFTAR ENDPOINT API

### Modul 1: Autentikasi & Sesi (`/api/v1/auth`)

#### 2.1 Login Admin
- **Endpoint:** `POST /api/v1/auth/admin/login`
- **Deskripsi:** Autentikasi Admin melalui Supabase Auth (`signInWithPassword`) dan validasi `admin_profiles.is_active`.
- **Request Body:**
  ```json
  {
    "email": "admin@lombokbarat.go.id",
    "password": "********"
  }
  ```
- **HTTP Status Code:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`.

#### 2.2 Login Operator (Terpadu: Password / PIN / Magic Link)
- **Endpoint:** `POST /api/v1/auth/operator/login`
- **Deskripsi:** Memverifikasi Operator sesuai mode aktif pada `system_settings.operator_auth_mode` dan menerbitkan cookie sesi tunggal `pilkades_op_session`.
- **Request Body (Discriminated Union berdasarkan `mode`):**
  ```json
  {
    "mode": "PIN",
    "operator_code": "OP-LINGSAR-01",
    "pin": "482910"
  }
  ```
  *Varian lain:*
  - `mode: "PASSWORD"` $\to$ `{ "mode": "PASSWORD", "username": "string", "password": "string" }`
  - `mode: "MAGIC_LINK"` $\to$ `{ "mode": "MAGIC_LINK", "token": "string" }`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "operator_id": "uuid",
      "full_name": "Operator Lingsar TPS 1",
      "village_id": "uuid-or-null",
      "tps_number": 1,
      "schedule_status": {
        "is_open": true,
        "election_date": "2026-12-10",
        "is_manually_closed": false
      }
    },
    "message": "Login operator berhasil"
  }
  ```
- **HTTP Status Code:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden` (`INVALID_AUTH_MODE`), `409 Conflict` (`SESSION_ALREADY_ACTIVE` bila akun masih aktif di perangkat lain), `429 Too Many Requests` (`ACCOUNT_LOCKED`).

#### 2.3 Logout & Cek Sesi Aktif
- `POST /api/v1/auth/admin/logout` (`200 OK`) — Menghapus sesi Supabase Auth Admin.
- `POST /api/v1/auth/operator/logout` (`200 OK`) — Mengosongkan `active_session_id` di database & menghapus cookie `pilkades_op_session` sehingga akun bisa dipakai login di perangkat lain.
- `GET /api/v1/auth/session` (`200 OK`) — Mengembalikan informasi sesi aktif (Admin/Operator/Guest), `operator_auth_mode` aktif, dan status jadwal WITA saat ini.

---

### Modul 2: Rekapitulasi Publik (`Read-Only`) (`/api/v1/public`)

#### 2.4 Ringkasan Progres Nasional/Kabupaten & Jadwal
- **Endpoint:** `GET /api/v1/public/summary`
- **Deskripsi:** Mengambil statistik global 77 desa (jumlah TPS masuk, terverifikasi, `total_verified_votes` dari TPS `TERVERIFIKASI`, `total_provisional_votes` dari TPS `DRAFT` + `MENUNGGU_VERIFIKASI`, `total_votes = total_verified_votes + total_provisional_votes`, status jadwal WITA, dan waktu pembaruan terakhir).
- **HTTP Status Code:** `200 OK`.

#### 2.5 Daftar Pemenang & Rekap Seluruh Desa
- **Endpoint:** `GET /api/v1/public/winners`
- **Query Parameters:** `district_id` (UUID, opsional), `search` (string, opsional), `status` (`ALL | VALID | SEMENTARA`, default `ALL`).
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": [
      {
        "village_id": "uuid",
        "district_name": "Lingsar",
        "village_name": "Lingsar",
        "tps_count": 5,
        "verified_tps_count": 5,
        "provisional_tps_count": 5,
        "total_verified_votes": 2176,
        "total_provisional_votes": 0,
        "total_votes": 2176,
        "data_status": "VALID",
        "leading_candidate": {
          "candidate_id": "uuid",
          "ballot_number": 3,
          "full_name": "Sahyan",
          "verified_votes": 1100,
          "provisional_votes": 0,
          "total_votes": 1100
        },
        "runner_up_candidate": {
          "candidate_id": "uuid-2",
          "ballot_number": 1,
          "full_name": "Calon #2",
          "verified_votes": 1094,
          "provisional_votes": 0,
          "total_votes": 1094
        },
        "vote_margin": 6
      }
    ],
    "message": "Rekap pemenang berhasil diambil"
  }
  ```
- **HTTP Status Code:** `200 OK`.

#### 2.6 Detail Rekap & Grafik per Desa
- **Endpoint:** `GET /api/v1/public/villages/{villageId}/recap`
- **Deskripsi:** Mengembalikan rekap suara per calon (`verified_votes` dari `TERVERIFIKASI`, `provisional_votes` dari `DRAFT` + `MENUNGGU_VERIFIKASI`, serta `total_votes = verified_votes + provisional_votes` beserta masing-masing persentasenya) dan status tiap TPS (`BELUM_DIISI | DRAFT | MENUNGGU_VERIFIKASI | TERVERIFIKASI`) dengan cache edge `s-maxage=30`, tanpa mengekspos foto Form C1 maupun identitas privat operator.
- **HTTP Status Code:** `200 OK`, `404 Not Found`.

---

### Modul 3: Input Suara & Unggah Form C1 (Operator) (`/api/v1/operator`)

#### 2.7 Daftar Desa & Status TPS untuk Operator
- **Endpoint:** `GET /api/v1/operator/villages`
- **Deskripsi:** Mengembalikan daftar desa dan daftar TPS yang boleh diakses Operator (1 TPS spesifik jika `village_id` & `tps_number` terikat, 1 desa jika hanya `village_id` terikat, atau seluruh desa jika lintas wilayah) beserta daftar calon.
- **Endpoint Detail TPS:** `GET /api/v1/operator/tps?village_id={uuid}&tps_number={1..20}`
- **Deskripsi:** Mengambil data suara saat ini, status TPS, preview C1 (signed URL sementara jika milik draft), dan status apakah form terkunci.
- **HTTP Status Code:** `200 OK`, `401 Unauthorized`, `403 Forbidden`.

#### 2.14C Pemantauan Desa Selisih Suara Tipis ($\le 10$ Suara / Potensi Gugatan)
- **Endpoint:** `GET /api/v1/admin/monitoring/close-races`
- **Deskripsi:** Mengembalikan daftar desa yang sudah memiliki suara masuk lengkap dengan `leading_candidate`, `runner_up_candidate`, dan `vote_margin` (`#1 - #2`) terurut dari selisih terkecil (`0`, `1`, ..., `N`) beserta ringkasan `close_total` ($\le 10$ suara), `close_valid`, `close_provisional`, dan `tied_total`. Menggunakan `Cache-Control: no-store` dan khusus Admin.
- **HTTP Status Code:** `200 OK`, `401 Unauthorized`, `403 Forbidden`.

#### 2.8 Simpan / Perbarui Suara Live (`DRAFT`)
- **Endpoint:** `PUT /api/v1/operator/tps/draft`
- **Deskripsi:** Menyimpan atau memperbarui perolehan suara secara *idempotent UPSERT* pada kunci unik `(village_id, tps_number)`. Dilengkapi pengaman **2 tingkat** terhadap skrip/spam: batas wajar **15x / menit** (`429 RATE_LIMITED`) dan **Auto-Lock akun** jika melebihi **30x / menit** (`is_active = false`, sesi dicabut, dicatat ke `audit_logs`). Ditolak jika jadwal terkunci atau status TPS sudah `MENUNGGU_VERIFIKASI` / `TERVERIFIKASI`.
- **Request Body:**
  ```json
  {
    "village_id": "uuid",
    "tps_number": 1,
    "entries": [
      { "candidate_id": "uuid-1", "votes": 120 },
      { "candidate_id": "uuid-2", "votes": 85 },
      { "candidate_id": "uuid-3", "votes": 140 }
    ]
  }
  ```
- **HTTP Status Code:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden` (`SCHEDULE_LOCKED`), `409 Conflict` (`TPS_ALREADY_SUBMITTED`).

#### 2.9 Unggah Foto Bukti Form C1
- **Endpoint:** `POST /api/v1/operator/tps/c1-upload`
- **Content-Type:** `multipart/form-data` (`village_id`, `tps_number`, `file`: JPEG/PNG/WebP $\le 5\text{ MB}$).
- **Deskripsi:** Memvalidasi *rate limit* 2 tingkat (**maks 5x / 10 menit** untuk toleransi foto ulang buram $\to$ `429 RATE_LIMITED`; **> 12x / 10 menit** $\to$ **Auto-Lock akun**), memeriksa *magic bytes*, memvalidasi resolusi aman ($\le 6000\times 6000$ px), melakukan *re-encoding* bersih via `sharp` (menghapus EXIF/GPS & payload *polyglot*), menyimpan file dengan nama UUID ke private bucket `c1-evidences`, dan mengaitkannya ke `tps_submissions.c1_photo_path` (membuat record `DRAFT` jika belum ada).
- **HTTP Status Code:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden` (`SCHEDULE_LOCKED`), `409 Conflict` (`TPS_ALREADY_SUBMITTED`), `429 Too Many Requests` (`RATE_LIMITED`).

#### 2.10 Submit Final & Kunci Data TPS
- **Endpoint:** `POST /api/v1/operator/tps/submit`
- **Request Body:**
  ```json
  {
    "village_id": "uuid",
    "tps_number": 1,
    "confirm_final": true
  }
  ```
- **Proses:** Memvalidasi jadwal terbuka, kelengkapan angka suara untuk seluruh calon aktif di desa tersebut, dan keberadaan `c1_photo_path`. Mengubah status menjadi `MENUNGGU_VERIFIKASI` dan mencatat `submitted_at` + audit log.
- **HTTP Status Code:** `200 OK`, `400 Bad Request` (`C1_PHOTO_REQUIRED` / suara belum lengkap), `401 Unauthorized`, `403 Forbidden` (`SCHEDULE_LOCKED`), `409 Conflict` (`TPS_ALREADY_SUBMITTED`).

---

### Modul 4: Verifikasi & Koreksi Data (Admin) (`/api/v1/admin/verifications`)

#### 2.11 Daftar Antrean Verifikasi TPS (Verification Inbox)
- **Endpoint:** `GET /api/v1/admin/verifications`
- **Query Parameters:** `status` (`MENUNGGU_VERIFIKASI | TERVERIFIKASI | DRAFT | ALL`, default `MENUNGGU_VERIFIKASI`), `sort` (`oldest_first | newest_first`, default `oldest_first` untuk FIFO), `district_id` (UUID kecamatan, opsional untuk pembagian tugas verifikator per kecamatan), `village_id` (UUID, opsional), `page`, `limit`.
- **Response `200 OK`:** Mengembalikan daftar antrean TPS beserta `meta: { pending_count, draft_count, verified_count }` (terfilter sesuai kecamatan bila `district_id` diisi), `global_meta`, serta daftar `districts`.
- **HTTP Status Code:** `200 OK`, `401 Unauthorized`, `403 Forbidden`.

#### 2.14C Pemantauan Desa Selisih Suara Tipis ($\le 10$ Suara / Potensi Gugatan)
- **Endpoint:** `GET /api/v1/admin/monitoring/close-races`
- **Deskripsi:** Mengembalikan daftar desa yang sudah memiliki suara masuk lengkap dengan `leading_candidate`, `runner_up_candidate`, dan `vote_margin` (`#1 - #2`) terurut dari selisih terkecil (`0`, `1`, ..., `N`) beserta ringkasan `close_total` ($\le 10$ suara), `close_valid`, `close_provisional`, dan `tied_total`. Menggunakan `Cache-Control: no-store` dan khusus Admin.
- **HTTP Status Code:** `200 OK`, `401 Unauthorized`, `403 Forbidden`.

#### 2.12 Detail Verifikasi TPS + Signed URL Foto C1
- **Endpoint:** `GET /api/v1/admin/verifications/{submissionId}?district_id={uuid}` *(opsional)*
- **Deskripsi:** Mengembalikan rincian suara per calon, riwayat audit TPS, *Signed URL* foto Form C1 (berlaku 300 detik), dan `next_submission_id` (terfokus ke `district_id` jika diisi).
- **HTTP Status Code:** `200 OK`, `404 Not Found`.

#### 2.13 Setujui Data TPS (`TERVERIFIKASI`)
- **Endpoint:** `POST /api/v1/admin/verifications/{submissionId}/approve`
- **Request Body:**
  ```json
  {
    "admin_notes": "Angka sesuai dengan foto Form C1",
    "district_id": "uuid-opsional"
  }
  ```
- **Response `200 OK`:** Mengembalikan status `TERVERIFIKASI`, `meta.pending_count`, `global_meta.pending_count`, serta `next_submission_id` (`uuid | null`) sebagai target *Auto-Next* ke TPS berikutnya di antrean FIFO (mengikuti `district_id` bila dipilih).
- **HTTP Status Code:** `200 OK`, `404 Not Found`, `409 Conflict`.

#### 2.13B Kembalikan TPS ke Draft (Minta Perbaikan Operator)
- **Endpoint:** `POST /api/v1/admin/verifications/{submissionId}/reopen`
- **Request Body:** `{ "admin_notes": "Alasan perbaikan wajib minimal 5 karakter", "district_id": "uuid-opsional" }`
- **Deskripsi:** Mengembalikan TPS berstatus `MENUNGGU_VERIFIKASI` ke `DRAFT`, menghapus `submitted_at` & `submitted_by`, menyimpan `admin_notes` untuk ditampilkan pada halaman `/operator`, mencatat aksi `TPS_REOPENED_TO_DRAFT` di `audit_logs`, serta mengembalikan `next_submission_id` untuk *Auto-Next* antrean FIFO.
- **HTTP Status Code:** `200 OK`, `400 Bad Request`, `404 Not Found`, `409 Conflict`.

#### 2.14 Koreksi Suara / Foto C1 & Verifikasi oleh Admin
- **Endpoint:** `PATCH /api/v1/admin/verifications/{submissionId}/correct`
- **Content-Type:** `application/json` atau `multipart/form-data` (jika mengganti foto C1). Mendukung `district_id` opsional untuk cakupan *Auto-Next*.
- **Deskripsi:** Admin memperbarui angka suara calon dan/atau mengganti foto Form C1 yang benar, menandai `is_corrected_by_admin = true`, opsional langsung menyetujui (`approve_immediately: true`), mencatat nilai sebelum & sesudah di `audit_logs`, serta mengembalikan `next_submission_id` (`uuid | null`) bila langsung disetujui.
- **HTTP Status Code:** `200 OK`, `400 Bad Request`, `404 Not Found`.

#### 2.14B Papan Monitoring Matriks 77 Desa & Status TPS
- **Endpoint:** `GET /api/v1/admin/monitoring/villages`
- **Deskripsi:** Mengembalikan ringkasan progres seluruh desa beserta kotak status setiap TPS (`1..tps_count`) agar Admin segera mengetahui desa yang perlu verifikasi maupun yang belum melapor sama sekali.
- **Query Parameters:** `category` (`ALL | NEEDS_VERIFICATION | HAS_DRAFT | NOT_STARTED | ALL_VERIFIED`, default `ALL`), `district_id` (UUID, opsional), `search` (string, opsional).
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "counts": {
        "all": 77,
        "needs_verification": 12,
        "has_draft": 18,
        "not_started": 15,
        "all_verified": 32
      },
      "villages": [
        {
          "village_id": "uuid",
          "district_name": "Lingsar",
          "village_name": "Lingsar",
          "tps_count": 5,
          "tps_grid": [
            { "tps_number": 1, "status": "TERVERIFIKASI", "submission_id": "uuid" },
            { "tps_number": 2, "status": "MENUNGGU_VERIFIKASI", "submission_id": "uuid" },
            { "tps_number": 3, "status": "DRAFT", "submission_id": "uuid" },
            { "tps_number": 4, "status": "BELUM_DIISI", "submission_id": null },
            { "tps_number": 5, "status": "BELUM_DIISI", "submission_id": null }
          ]
        }
      ]
    },
    "message": "Data monitoring desa berhasil diambil"
  }
  ```
- **HTTP Status Code:** `200 OK`, `401 Unauthorized`, `403 Forbidden`.

#### 2.14C Pemantauan Desa Selisih Suara Tipis ($\le 10$ Suara / Potensi Gugatan)
- **Endpoint:** `GET /api/v1/admin/monitoring/close-races`
- **Deskripsi:** Mengembalikan daftar desa yang sudah memiliki suara masuk lengkap dengan `leading_candidate`, `runner_up_candidate`, dan `vote_margin` (`#1 - #2`) terurut dari selisih terkecil (`0`, `1`, ..., `N`) beserta ringkasan `close_total` ($\le 10$ suara), `close_valid`, `close_provisional`, dan `tied_total`. Menggunakan `Cache-Control: no-store` dan khusus Admin.
- **HTTP Status Code:** `200 OK`, `401 Unauthorized`, `403 Forbidden`.

---

### Modul 5: Master Data, Operator, & Pengaturan Sistem (Admin)

#### 2.15 Master Desa & Calon
- `GET /api/v1/admin/villages` | `POST /api/v1/admin/villages` | `PATCH /api/v1/admin/villages/{id}` | `DELETE /api/v1/admin/villages/{id}` (validasi `tps_count` 1–20).
- `GET /api/v1/admin/candidates` | `POST /api/v1/admin/candidates` | `PATCH /api/v1/admin/candidates/{id}` | `DELETE /api/v1/admin/candidates/{id}` (validasi unik `ballot_number` per desa).
- `POST /api/v1/admin/import/excel` — Mengimpor daftar desa dan calon awal dari format Excel (`daftar_desa`, `daftar_calon`) secara idempoten.

#### 2.16 Manajemen Operator
- `GET /api/v1/admin/operators` | `POST /api/v1/admin/operators` | `PATCH /api/v1/admin/operators/{id}` | `DELETE /api/v1/admin/operators/{id}` (mendukung penugasan per TPS `village_id` + `tps_number`).
- `POST /api/v1/admin/operators/generate-village` — Men-generate akun operator otomatis untuk setiap TPS (`1..tps_count`) di desa terpilih beserta kredensial awal (PIN, Password, dan Magic Link).
- `POST /api/v1/admin/operators/{id}/revoke-session` — Mencabut sesi HP aktif & membersihkan peringatan login ganda tanpa mengubah PIN, Password, atau Magic Link yang sudah dimiliki operator.
- `POST /api/v1/admin/operators/{id}/rotate-credentials` — Mereset password, PIN, atau menerbitkan ulang token Magic Link baru (meningkatkan `token_version`, mengosongkan sesi aktif, dan membersihkan peringatan login ganda).

#### 2.17 Pengaturan Jadwal, Visibilitas Publik & Link Pimpinan
- `GET /api/v1/admin/settings` — Mengambil `election_date`, `election_start_time` (default `'14:00'`), `is_manually_closed`, `operator_auth_mode`, `is_public_recap_enabled`, `has_leader_link`, `leader_token_version`, dan status jendela input WITA saat ini (tanpa mengekspos `leader_magic_token_hash`).
- `PATCH /api/v1/admin/settings` — Mengubah `election_date` (`YYYY-MM-DD`), `election_start_time` (`HH:MM`, default `14:00` WITA), `operator_auth_mode` (`PASSWORD | PIN | MAGIC_LINK | ALL`), `is_public_recap_enabled` (`boolean`), atau membuka kembali penutupan manual (`is_manually_closed: false`) jika diperlukan.
- `POST /api/v1/admin/settings/close-election` — Menutup seluruh proses input Operator secara langsung (`is_manually_closed = true`, mencatat `closed_at` dan `closed_by`).
- `POST /api/v1/admin/settings/leader-link` — Menerbitkan atau merotasi 1 token Magic Link khusus Portal Pimpinan (`leader_magic_token_hash` di-hash SHA-256 dan `leader_token_version` dinaikkan untuk menggugurkan sesi pimpinan lama), mengembalikan `one_time_leader_token` satu kali tampil.

---

### Modul 6: Portal Monitoring Pimpinan (Read-Only, Tanpa Foto C1)

#### 2.18 Autentikasi Link Khusus Pimpinan
- `POST /api/v1/auth/leader/login` — Memverifikasi `token` terhadap `leader_magic_token_hash` dengan `timingSafeEqual` dan menerbitkan cookie sesi JWT `pilkades_leader_session` (`HttpOnly`, masa aktif 24 jam, terikat `leader_token_version`).
- `POST /api/v1/auth/leader/logout` — Menghapus cookie `pilkades_leader_session`.

#### 2.19 Data Monitoring Portal Pimpinan (`/api/v1/pimpinan/*`)
- `GET /api/v1/pimpinan/overview` — Dilindungi `requireLeaderSession()` (`Cache-Control: no-store`). Mengembalikan ringkasan agregat kabupaten (`summary`), daftar pemenang/rekap 77 desa (`winners`), matriks progres 77 desa (`monitoring`), dan desa selisih tipis $\le 10$ (`close_races`) tanpa URL/path foto Form C1.
- `GET /api/v1/pimpinan/villages/{villageId}` — Dilindungi `requireLeaderSession()` (`Cache-Control: no-store`). Mengembalikan rincian suara calon dan status masing-masing TPS di desa terpilih tanpa mengekspos foto Form C1.
