# API Specification (RESTful OAS 3.0 Standard)

**Proyek:** [Nama Proyek / Sistem]  
**Versi API:** v1  
**Base URL:** `/api/v1`  
**Format Payload:** `application/json` (UTF-8)  
**Dokumen Arsitektur:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. STANDAR & KONVENSI API

1. **Penamaan Rute:** Berorientasi pada kata benda jamak (*Resource Noun Plural*), contoh: `/api/v1/[resources]`.
2. **Autentikasi:** Menggunakan Bearer Token (JWT) pada header HTTP `Authorization: Bearer <token>`.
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
         "message": "Deskripsi kesalahan",
         "details": []
       }
     }
     ```

---

## 2. DAFTAR ENDPOINT API

### Modul: [Nama Modul / Sumber Daya 1]

#### 2.1 Mengambil Daftar Data ([Resources])
- **Endpoint:** `GET /api/v1/[resources]`
- **Deskripsi:** Mengambil daftar [resources] dengan dukungan pagination dan filter.
- **Query Parameters:**
  - `page` (integer, default: 1): Nomor halaman.
  - `limit` (integer, default: 20): Jumlah data per halaman.
  - `search` (string, optional): Kata kunci pencarian.
- **HTTP Status Code:**
  - `200 OK`: Data berhasil diambil.
  - `401 Unauthorized`: Token tidak valid atau tidak disertakan.

#### 2.2 Mengambil Detail Data ([Resource] by ID)
- **Endpoint:** `GET /api/v1/[resources]/{id}`
- **Deskripsi:** Mengambil satu data spesifik berdasarkan identifier unik.
- **Path Parameter:** `id` (UUID / string): Identifier unik data.
- **HTTP Status Code:**
  - `200 OK`: Data ditemukan.
  - `404 Not Found`: Data dengan ID tersebut tidak ditemukan.

#### 2.3 Membuat Data Baru
- **Endpoint:** `POST /api/v1/[resources]`
- **Deskripsi:** Menambahkan data baru ke dalam sistem.
- **Request Body:**
  ```json
  {
    "name": "string (wajib, min 3 karakter)",
    "description": "string (opsional)"
  }
  ```
- **HTTP Status Code:**
  - `201 Created`: Data baru berhasil dibuat.
  - `400 Bad Request`: Validasi input gagal.

#### 2.4 Memperbarui Sebagian Data
- **Endpoint:** `PATCH /api/v1/[resources]/{id}`
- **Deskripsi:** Memperbarui satu atau beberapa field data.
- **HTTP Status Code:**
  - `200 OK`: Data berhasil diperbarui.
  - `404 Not Found`: Data tidak ditemukan.

#### 2.5 Menghapus Data
- **Endpoint:** `DELETE /api/v1/[resources]/{id}`
- **Deskripsi:** Menghapus data dari sistem (soft delete / hard delete sesuai kebijakan).
- **HTTP Status Code:**
  - `204 No Content`: Berhasil dihapus tanpa konten balasan.
  - `404 Not Found`: Data tidak ditemukan.

