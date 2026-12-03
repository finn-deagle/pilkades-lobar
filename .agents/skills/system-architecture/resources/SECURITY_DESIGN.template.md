# Security Architecture & Data Protection Specification

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Standar Keamanan Acuan:**
- **NIST RBAC (ANSI/INCITS 359-2004):** Kontrol akses berbasis peran
- **OWASP ASVS / Top 10:** Mitigasi kerentanan keamanan aplikasi
- **ISO/IEC 27001:2022 (Annex A.8):** Kontrol teknologi & Secure Coding
- **Peraturan BSSN No. 4 Tahun 2021:** Standar teknis keamanan aplikasi (Pasal 27)
- **UU No. 27 Tahun 2022 (UU PDP):** Prinsip pelindungan data pribadi (Pasal 3 & 4)
- **Buku Saku Mitigasi Celah (CWE Top 25 & OWASP):** [knowledge-base-vulnerability-mitigation.md](../../KB/security-compliance/knowledge-base-vulnerability-mitigation.md)  
**Dokumen Arsitektur:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. MODEL KONTROL AKSES BERBASIS PERAN (NIST RBAC MATRIX)

Sistem menggunakan model RBAC untuk menegakkan prinsip *Least Privilege* pada setiap sumber daya bisnis (*resources*).

### 1.1 Definisi Peran (Role Definitions)
| Peran (Role) | Tingkat Otoritas | Deskripsi Tanggung Jawab |
|---|---|---|
| **Admin** | Tertinggi | Kontrol penuh sistem, manajemen konfigurasi, dan pengguna |
| **Operator / Staff** | Menengah | Eksekusi transaksi harian dan manajemen data operasional |
| **User / Member** | Standar | Mengakses data pribadi dan layanan mandiri |
| **Guest / Public** | Terbatas | Akses publik hanya baca (*read-only*) |

### 1.2 Matriks Hak Akses (Permissions Matrix)

| Modul / Sumber Daya | Operasi | Admin | Operator | User / Member | Guest |
|---|---|:---:|:---:|:---:|:---:|
| **Manajemen Pengguna** | Create / Update / Delete | ✅ | ❌ | ❌ | ❌ |
| | Read All | ✅ | ❌ | ❌ | ❌ |
| | Read Own Profile | ✅ | ✅ | ✅ | ❌ |
| **[Modul Bisnis 1]** | Create | ✅ | ✅ | ❌ | ❌ |
| | Read | ✅ | ✅ | ✅ (milik sendiri) | ❌ |
| | Update | ✅ | ✅ | ❌ | ❌ |
| | Delete | ✅ | ❌ | ❌ | ❌ |

*Keterangan:*  
- ✅ = Diizinkan  
- ❌ = Dilarang (HTTP 403 Forbidden)

---

## 2. ARSITEKTUR OTENTIKASI & MANAJEMEN SESI (BSSN & ISO 27001 A.8.5)

### 2.1 Alur Otentikasi (Authentication Flow)
1. Klien mengirim kredensial melalui koneksi aman HTTPS/TLS 1.3 (`POST /api/v1/auth/login`).
2. Server memverifikasi kredensial pada sisi server (*server-side verification*) terhadap hash tersimpan.
3. Jika valid, server menerbitkan token akses aman (JWT berumur pendek atau Session Cookie aman).
4. Setiap request ke endpoint terproteksi wajib menyertakan token otentikasi.

### 2.2 Kebijakan Keamanan Kredensial & Token
- **Algoritma Hashing Password:** Wajib menggunakan algoritma adaptif kuat ber-salt (*Argon2id* atau *BCrypt* dengan cost factor $\ge 12$). Dilarang menggunakan MD5/SHA256 tanpa salt.
- **Proteksi Brute-Force:** Pembatasan percobaan login maksimum (misal: 5 kali berturut-turut) diikuti penguncian akun sementara (*account lockout*) atau CAPTCHA/rate-limiting.
- **Masa Berlaku Token & Timeout Sesi:**
  - Token Sesi / Access Token: Berlaku maksimal [15 - 60] menit.
  - Idle Session Timeout: Sesi otomatis dinonaktifkan jika tidak ada aktivitas pengguna selama [15 - 30] menit.
  - Refresh Token: Berlaku [7 - 30] hari dengan rotasi otomatis (*token rotation*) dan pembatalan instan saat *log-out*.
- **Penyimpanan Token Klien:** Token disimpan menggunakan Cookie dengan atribut wajib:
  `HttpOnly` (mencegah pencurian XSS), `Secure` (hanya dikirim via HTTPS), dan `SameSite=Strict` atau `SameSite=Lax` (mitigasi CSRF).

---

## 3. PERLINDUNGAN DATA PRIBADI & SENSITIF (UU PDP NO. 27/2022 & ISO 27001 A.8.11)

### 3.1 Klasifikasi Data yang Diproses
| Kategori Data | Contoh Elemen Data | Perlakuan Keamanan & Kriptografi |
|---|---|---|
| **Data Pribadi Umum** | Nama lengkap, jenis kelamin, alamat email, nomor telepon | Disimpan terstruktur, validasi format, kontrol akses RBAC |
| **Data Pribadi Spesifik / Sensitif** | Kata sandi, data keuangan, identitas unik kependudukan (NIK) | Enkripsi *at-rest* (AES-256-GCM), penyamaran (*masking*), hashing adaptif |
| **Data Transaksional & Sistem** | Log aktivitas, ID sesi, jejak audit, IP address | Anonimisasi/pseudonimisasi pada log, retensi sesuai kebijakan |

### 3.2 Pemenuhan Hak Subjek Data (UU PDP Pasal 5 - 15)
- **Hak Akses & Pembaruan:** Pengguna berhak meninjau dan memperbarui data profil pribadinya setiap saat melalui modul pengaturan akun.
- **Hak Penghapusan / Pemusnahan (*Right to Erasure*):** Mekanisme penghapusan akun (*account deactivation / data deletion*) disediakan dengan verifikasi ganda.
- **Prinsip Minimasi Data (*Data Minimization*):** Formulir input hanya meminta data yang relevan dan dibutuhkan langsung oleh tujuan pemrosesan bisnis.

---

## 4. STANDAR TEKNIS KEAMANAN APLIKASI (OWASP ASVS & BSSN NO. 4/2021 PASAL 27)

| Fungsi Keamanan Teknis | Persyaratan Teknis | Implementasi pada Arsitektur |
|---|---|---|
| **Validasi Input** | *Server-side validation* fail-closed; allowlisting tipe, panjang, dan format data. | Skema validasi (Zod / Joi / Pydantic) pada seluruh payload request |
| **Pencegahan Injeksi (SQLi/XSS)** | Parameterized queries atau ORM baku; sanitasi luaran (*output escaping*). | Penggunaan ORM resmi (Prisma/Drizzle/TypeORM), header CSP (*Content Security Policy*) |
| **Penanganan Eror Aman** | Pesan eror publik dilarang mengekspos stack trace, query database, atau informasi sensitif. | Global Exception Handler dengan kode respon seragam (*generic user error*) |
| **Pengamanan Komunikasi** | Seluruh jalur data terenkripsi menggunakan TLS 1.3 / HTTPS; nonaktifkan cipher lama. | Enkripsi SSL/TLS end-to-end, penegakan header HSTS (*HTTP Strict Transport Security*) |
| **Keamanan Dependensi (A.8.28)** | Pustaka pihak ketiga bebas dari kerentanan kritis yang diketahui (*Known Vulnerabilities*). | Pemindaian dependensi otomatis (`npm audit`, Snyk, Trivy) |

---

## 5. LOG AUDIT & JEJAK KEAMANAN (BSSN NO. 4/2021 & ISO 27001 A.8.15 / A.8.17)

Setiap peristiwa keamanan kritikal wajib dicatat dalam jejak audit (*Audit Trail*):

### 5.1 Format Catatan Log Audit
```json
{
  "timestamp": "2026-11-06T09:30:00Z",
  "event_type": "USER_LOGIN_SUCCESS",
  "actor_id": "usr_99812",
  "actor_role": "Operator",
  "ip_address": "192.168.1.10",
  "resource_accessed": "/api/v1/orders",
  "action": "CREATE",
  "status": "SUCCESS"
}
```

### 5.2 Kebijakan Keamanan Log
1. **Sinkronisasi Waktu (NTP):** Jam seluruh server aplikasi dan database wajib disinkronkan menggunakan *Network Time Protocol* (NTP) yang terverifikasi.
2. **Larangan Kebocoran Data (*Log Sanitization*):** **DILARANG KERAS** mencatat informasi kredensial (kata sandi mentah, token otentikasi penuh, nomor kartu pembayaran/CVV, NIK lengkap) ke dalam file log konsol atau file teks.
3. **Integritas Log:** Berkas log dilindungi dari modifikasi atau penghapusan tanpa izin (*read-only / append-only*) untuk menjamin kebutuhan audit investigasi siber.
