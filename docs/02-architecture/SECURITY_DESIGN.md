# Security Architecture & Data Protection Specification

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Standar Keamanan Acuan:**
- **NIST RBAC (ANSI/INCITS 359-2004):** Kontrol akses berbasis peran
- **OWASP ASVS / Top 10:** Mitigasi kerentanan keamanan aplikasi web
- **ISO/IEC 27001:2022 (Annex A.8):** Kontrol teknologi & Secure Coding
- **Peraturan BSSN No. 4 Tahun 2021:** Standar teknis keamanan aplikasi (Pasal 27)
- **UU No. 27 Tahun 2022 (UU PDP):** Prinsip pelindungan data pribadi (Pasal 3 & 4)
- **Buku Saku Mitigasi Celah (CWE Top 25 & OWASP):** [knowledge-base-vulnerability-mitigation.md](../../KB/security-compliance/knowledge-base-vulnerability-mitigation.md)  
**Dokumen Arsitektur:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. MODEL KONTROL AKSES BERBASIS PERAN (NIST RBAC MATRIX)

Sistem menerapkan prinsip *Least Privilege* dan *Fail-Closed* di sisi server untuk memisahkan hak akses **Admin**, **Operator**, dan **Publik (Guest)**.

### 1.1 Definisi Peran (Role Definitions)
| Peran (Role) | Tingkat Otoritas | Deskripsi Tanggung Jawab |
|---|---|---|
| **Admin** | Tertinggi | Mengatur jadwal & mode akses, mengelola master desa/calon/operator, memverifikasi & mengoreksi suara/foto C1, menutup pelaksanaan |
| **Operator** | Terbatas (Kontekstual) | Menginput suara `DRAFT`, mengunggah foto Form C1, dan melakukan `SUBMIT_FINAL` hanya saat jadwal `TERBUKA` & status TPS belum disubmit final |
| **Publik (Guest)** | Read-Only Agregat | Melihat dasbor rekapitulasi suara sementara/valid, grafik, dan daftar pemenang per desa tanpa akses edit atau foto C1 privat |

### 1.2 Matriks Hak Akses (Permissions Matrix)

| Modul / Sumber Daya | Operasi | Admin | Operator | Publik (Guest) |
|---|---|:---:|:---:|:---:|
| **Pengaturan Sistem (Jadwal, Mode Akses, Tutup)** | Read / Update / Close | ✅ | ❌ | ❌ |
| **Master Desa, TPS (1–20) & Calon** | Create / Update / Delete / Import | ✅ | ❌ | ❌ |
| | Read Daftar Desa & Calon | ✅ | ✅ | ✅ |
| **Manajemen Kredensial Operator** | Create / Update / Rotate / Deactivate | ✅ | ❌ | ❌ |
| **Input Suara TPS (`DRAFT`)** | Create / Update (UPSERT) | ✅ (via koreksi) | ✅ *(hanya saat Jadwal Terbuka & status bukan Final)* | ❌ |
| **Unggah Foto Form C1** | Upload ke `c1-evidences` | ✅ (via koreksi) | ✅ *(hanya saat Jadwal Terbuka & status bukan Final)* | ❌ |
| **Submit Final TPS** | Lock `MENUNGGU_VERIFIKASI` | ❌ | ✅ *(hanya saat Jadwal Terbuka & C1 ada)* | ❌ |
| **Verifikasi & Koreksi Data TPS** | Approve / Correct / Lihat Signed C1 | ✅ | ❌ | ❌ |
| **Rekapitulasi Suara & Pemenang** | Read Agregat (`Sementara` vs `Valid`) | ✅ | ✅ | ✅ |
| **Audit Log Keamanan** | Read | ✅ | ❌ | ❌ |

*Keterangan:* Setiap pelanggaran hak akses ditolak oleh server dengan HTTP `401 Unauthorized` (belum login) atau `403 Forbidden` / `409 Conflict` (tidak berwenang / terkunci).

---

## 2. ARSITEKTUR OTENTIKASI & MANAJEMEN SESI (BSSN & ISO 27001 A.8.5)

### 2.1 Alur Otentikasi Ganda Terisolasi
1. **Otentikasi Admin (Supabase Auth + `@supabase/ssr`):**
   - Admin login melalui `POST /api/v1/auth/admin/login` (HTTPS/TLS 1.3).
   - Server memverifikasi kredensial via Supabase GoTrue dan wajib memeriksa baris aktif pada tabel `admin_profiles` (`is_active = true`).
2. **Otentikasi Operator (Unified 3-Mode Auth):**
   - Endpoint `POST /api/v1/auth/operator/login` memeriksa `system_settings.operator_auth_mode`:
     - Jika mode = `PASSWORD`: hanya menerima `username` + `password`.
     - Jika mode = `PIN`: hanya menerima `operator_code` + `pin`.
     - Jika mode = `MAGIC_LINK`: hanya menerima `token` unik URL.
     - Jika mode = `ALL`: menerima salah satu dari ketiga metode di atas.
   - Setelah validasi sukses, server menerbitkan cookie sesi `pilkades_op_session` (JWT bertanda tangan HS256 menggunakan `OPERATOR_SESSION_SECRET`).
   - Pada setiap request Operator, server memeriksa tanda tangan JWT, masa kedaluwarsa, serta kesesuaian `token_version` dan `is_active` pada tabel `operators`.

### 2.2 Kebijakan Keamanan Kredensial & Token
- **Algoritma Hashing Password & PIN:** Wajib menggunakan `bcrypt` dengan *cost factor* $\ge 12$.
- **Hashing Token Magic Link:** Token URL acak (min. 32 byte / 256-bit CSPRNG) hanya ditampilkan/disalin 1 kali saat pembuatan/rotasi; di database hanya disimpan nilai hash `SHA-256` (`magic_token_hash`).
- **Proteksi Brute-Force:** Maksimal 5 kali percobaan gagal login berturut-turut untuk satu akun Operator memicu penguncian sementara selama 15 menit (`locked_until`), dilengkapi *rate limiting* per alamat IP.
- **Atribut Cookie Sesi:** `HttpOnly` (anti-XSS), `Secure` (wajib HTTPS di produksi), `SameSite=Lax` (mitigasi CSRF), masa berlaku sesi Operator maksimal 12 jam.
- **Isolasi Kunci Superadmin:** `SUPABASE_SERVICE_ROLE_KEY` dan `OPERATOR_SESSION_SECRET` **dilarang keras** diimpor pada file berkode `"use client"` atau dikirim ke browser (CWE-798 / CWE-200).

---

## 3. PERLINDUNGAN DATA PRIBADI & BUKTI C1 (UU PDP NO. 27/2022 & ANTI-WEBSHELL)

### 3.1 Klasifikasi Data & Prinsip Minimasi Data
| Kategori Data | Contoh Elemen Data | Perlakuan Keamanan |
|---|---|---|
| **Data Publik / Pemilihan** | Nama kecamatan, nama desa, nama calon & nomor urut, agregat suara per TPS/desa | Dapat ditampilkan secara transparan pada dasbor publik |
| **Kredensial & Identitas Operator** | Nama operator, username, password hash, PIN hash, magic token hash | Disimpan ter-hash di server; dilarang diekspos ke API publik |
| **Bukti Dokumen Form C1** | Foto dokumen C1 TPS (`c1-evidences`) | Disimpan di *Private Storage Bucket* (EXIF/GPS dibersihkan oleh `sharp`); Admin dan Operator pemilik draft melihat via *Signed URL* 300 detik, dan publik di `/desa/[id]` dapat meninjau secara *read-only* via *Signed URL* 300 detik khusus setelah TPS berstatus `TERVERIFIKASI` tanpa mengekspos path mentah storage maupun identitas operator |
| **Log Audit & Keamanan** | IP address, aktor, aksi, payload perubahan | Retensi append-only, disanitasi dari rahasia kredensial |

- **Data Minimization:** Sistem secara sadar **tidak mengumpulkan NIK, nomor KK, alamat rumah, atau data pribadi pemilih** sehingga risiko kebocoran data kependudukan ditekan ke nol.

### 3.2 Keamanan Unggah File Foto Form C1 (Anti-Webshell / Polyglot / CWE-434)
1. **Dilarang Simpan di Lokal/Folder `public/`:** Seluruh foto diunggah ke Supabase Storage *Private Bucket* (`c1-evidences`).
2. **Validasi Biner (*Magic Bytes*) di Server:** Server wajib memeriksa *header byte* biner aktual file (hanya `FF D8 FF` untuk JPEG, `89 50 4E 47` untuk PNG, `52 49 46 46 ... 57 45 42 50` untuk WebP) serta membatasi ukuran maksimal `5 MB`. File berekstensi/konten `.php`, `.html`, `.svg`, `.js`, atau eksekutabel langsung ditolak dengan HTTP `400`.
3. **Server-Side Image Re-encoding & Anti-Image-Bomb (`sharp`):** Server memvalidasi dimensi piksel maksimal (`6000×6000` px / `36 MP` via `limitInputPixels`) lalu melakukan *decode* dan *re-encode* ulang gambar (auto-orient + resize maks `2048px`), sehingga seluruh metadata EXIF/GPS dan potensi *polyglot payload* hancur sebelum file masuk ke *Private Bucket*.
4. **Rate Limiting Unggah:** Maksimal `10` kali unggah per `10` menit per operator (`429 RATE_LIMITED`) berbasis hitungan `audit_logs` untuk mencegah *storage flooding*.
5. **Penamaan File Terisolasi:** Nama file asli dari HP pengguna dibuang dan diganti dengan pola deterministik `{village_id}/tps-{tps_number}/{uuid}.{ext}` agar tidak memicu *path traversal* (`../`).

---

## 4. STANDAR TEKNIS KEAMANAN APLIKASI (OWASP ASVS & BSSN NO. 4/2021 PASAL 27)

| Fungsi Keamanan Teknis | Persyaratan Teknis | Implementasi pada Arsitektur |
|---|---|---|
| **Validasi Input** | *Server-side validation* fail-closed; tolak field asing | Skema `zod.object({...}).strict()` pada setiap Route Handler API |
| **Pencegahan Injeksi (SQLi/XSS)** | Parameterized query & auto-escaping | Query melalui Supabase SDK / parameterized SQL; larangan mutlak `dangerouslySetInnerHTML` |
| **Penegakan Status & Jadwal** | Anti-tampering & anti-race condition | Validasi jadwal WITA dan `status = 'DRAFT'` di server + PostgreSQL `UNIQUE (village_id, tps_number)` + RLS aktif |
| **Penanganan Eror Aman** | Tidak mengekspos stack trace / skema DB | Global Error Handler mengembalikan kode bisnis terstandar tanpa detail internal |
| **Header Keamanan HTTP** | Konfigurasi `vercel.json` & `next.config.ts` | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy: camera=(self), microphone=(), geolocation=()` *(mengizinkan kamera HP sendiri untuk foto Form C1 tanpa membuka akses mikrofon/lokasi)* |
| **Keamanan Dependensi** | Bebas CVE kritis | Pemindaian `pnpm audit` wajib pada Stage 6 QA |

---

## 5. LOG AUDIT & JEJAK KEAMANAN (BSSN NO. 4/2021 & ISO 27001 A.8.15)

### 5.1 Peristiwa Wajib Tercatat di `audit_logs`
- `ADMIN_LOGIN_SUCCESS` / `ADMIN_LOGIN_FAILED`
- `OPERATOR_LOGIN_SUCCESS` / `OPERATOR_LOGIN_FAILED` / `OPERATOR_ACCOUNT_LOCKED`
- `SETTINGS_UPDATED` / `ELECTION_MANUALLY_CLOSED`
- `OPERATOR_CREDENTIALS_ROTATED`
- `TPS_DRAFT_SAVED` / `TPS_C1_UPLOADED` / `TPS_SUBMIT_FINAL`
- `ADMIN_VERIFY_APPROVED` / `ADMIN_CORRECT_TALLY` (mencatat `before` dan `after` suara/C1)

### 5.2 Format Catatan Log Audit
```json
{
  "timestamp": "2026-12-10T08:45:12Z",
  "actor_type": "ADMIN",
  "actor_id": "a1b2c3d4-0000-4000-8000-000000000001",
  "actor_name": "Admin Kabupaten",
  "action": "ADMIN_CORRECT_TALLY",
  "entity_type": "tps_submissions",
  "entity_id": "e5f6a7b8-0000-4000-8000-000000000010",
  "payload": {
    "village_name": "Lingsar",
    "tps_number": 1,
    "changes": [{ "ballot_number": 1, "from": 100, "to": 110 }],
    "reason": "Koreksi salah ketik sesuai angka pada Form C1"
  },
  "ip_address": "103.xxx.xxx.xxx"
}
```

### 5.3 Kebijakan Keamanan Log
1. **Sinkronisasi Waktu (NTP):** Seluruh timestamp disimpan dalam format UTC (`TIMESTAMPTZ`) pada PostgreSQL dan dikonversi ke WITA pada tampilan UI.
2. **Larangan Kebocoran Rahasia (*Log Sanitization*):** Dilarang keras mencatat password mentah, PIN mentah, raw magic token, atau `SUPABASE_SERVICE_ROLE_KEY` ke dalam `audit_logs` maupun `console.log`.
3. **Integritas Log:** Tabel `audit_logs` hanya mengizinkan operasi `INSERT` oleh server terpercaya; operasi `UPDATE` dan `DELETE` ditolak melalui RLS dan *permissions*.
