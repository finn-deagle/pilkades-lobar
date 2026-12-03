# Implementation Plan & Developer Playbook

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Dokumen Induk:** [ARCHITECTURE.md](../02-architecture/ARCHITECTURE.md) & [UI_UX_DESIGN.md](../02-architecture/UI_UX_DESIGN.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. STRATEGI IMPLEMENTASI UMUM

### 1.1 Pendekatan Pengerjaan
Pengerjaan sistem dilakukan secara bertahap dan terisolasi dengan urutan:
1. **Fase Fondasi (Stage 4):** Setup environment, konfigurasi dependensi, scaffolding folder, serta implementasi *reusable utilities* dan *golden templates*.
2. **Fase Fitur Inti (Stage 5):** Implementasi modul bisnis secara iteratif berdasarkan prioritas kebutuhan (`SRS-FNC-xxx`).
3. **Fase Verifikasi (Stage 6):** Pengujian unit, integrasi, dan review keamanan menyeluruh.

### 1.2 Lingkungan Kerja & Prasyarat
- **Runtime / Bahasa:** [Node.js / Python / Go / dll. beserta versinya]
- **Package Manager:** [pnpm / npm / bun / pip / cargo]
- **Database Lokal:** [SQLite / PostgreSQL lokal / Docker container]

---

## 2. GOLDEN CODE TEMPLATES & REUSABLE UTILITIES BLUEPRINT (KAMUS ACUAN PENGEMBANGAN)

> **Tujuan Bagian Ini:** Berfungsi sebagai kamus acuan teknis. Jika di kemudian hari Anda (User) ingin menambahkan fitur, modul, atau halaman baru secara mandiri tanpa bantuan AI, Anda cukup menyalin (*copy-paste*) pola baku di bawah ini dan menyesuaikan bagian logikanya saja.

### 2.1 Cetak Biru Fungsi Utilitas Global (Reusable Utilities)
Utilitas ini diletakkan di `src/shared/utils/` atau `src/lib/` dan siap dipanggil di halaman mana pun:

1. **`apiClient` (Centralized HTTP Fetch Wrapper):**
   - Terletak di: `src/shared/utils/apiClient.ts`
   - Kemampuan: Otomatis menyematkan `Authorization: Bearer <token>`, menangani parsing JSON, interceptor error HTTP (401 otomatis redirect ke login), dan format error yang seragam.
2. **`formatters` (Formatting Helper):**
   - Terletak di: `src/shared/utils/formatters.ts`
   - Kemampuan: `formatCurrency(val)` (format IDR/USD standar), `formatDate(date, format)` (format tanggal lokal).
3. **`notifications` (Toast & Feedback Helper):**
   - Terletak di: `src/shared/utils/notify.ts`
   - Kemampuan: `notifySuccess(msg)`, `notifyError(msg)`, `confirmDialog(options)`.
4. **`validators` (Input Validation Helper):**
   - Terletak di: `src/shared/utils/validators.ts`
   - Kemampuan: Validasi email, panjang string, angka minimum/maksimum, dan pola regex umum.

---

### 2.2 Golden Code Template: Modul Backend (Controller $\to$ Service $\to$ Repository)

Pola baku sebuah modul backend modular di `src/modules/[nama_modul]/`:

```typescript
// 1. DTO / Validation Schema (contoh: [modul].dto.ts)
export interface Create[Entity]DTO {
  name: string;
  description?: string;
}

// 2. Repository Layer (contoh: [modul].repository.ts)
// Bertanggung jawab murni untuk query ke database
export class [Entity]Repository {
  async findAll(params: any) { /* Query database */ }
  async findById(id: string) { /* Query database by ID */ }
  async create(data: Create[Entity]DTO) { /* Insert ke database */ }
}

// 3. Service Layer (contoh: [modul].service.ts)
// Bertanggung jawab untuk logika bisnis dan aturan validasi
export class [Entity]Service {
  constructor(private repo: [Entity]Repository) {}

  async getAllItems(query: any) {
    return await this.repo.findAll(query);
  }

  async createNewItem(dto: Create[Entity]DTO) {
    // Terapkan aturan bisnis (Business Rules) di sini
    return await this.repo.create(dto);
  }
}

// 4. Controller Layer (contoh: [modul].controller.ts)
// Bertanggung jawab menerima request HTTP dan mengirim respon
export class [Entity]Controller {
  constructor(private service: [Entity]Service) {}

  async handleGet(req: any, res: any) {
    const data = await this.service.getAllItems(req.query);
    return res.status(200).json({ success: true, data });
  }

  async handlePost(req: any, res: any) {
    const data = await this.service.createNewItem(req.body);
    return res.status(201).json({ success: true, data });
  }
}
```

---

### 2.3 Golden Code Template: Halaman Frontend (List View & Form Input)

Pola baku halaman antarmuka di `src/pages/[nama_halaman]/` atau `src/components/[fitur]/`:

#### Pola A: Halaman Daftar Data (Table / List View)
- Memiliki: State data, state loading, pagination/filter, dan penanganan empty state.
- Acuan pola:
  ```text
  1. Load data via apiClient.get('/api/v1/[resources]') pada saat komponen dimuat.
  2. Jika loading = true -> tampilkan Skeleton UI.
  3. Jika data kosong -> tampilkan komponen EmptyState dengan tombol "+ Tambah".
  4. Jika data ada -> render tabel/grid data dengan tombol Edit dan Hapus.
  ```

#### Pola B: Halaman Form Input / Modal Dialog
- Memiliki: State form, validasi inline, tombol submit dengan loading spinner, dan feedback toast.
- Acuan pola:
  ```text
  1. Handle input onChange -> update form state.
  2. Handle submit -> validasi dengan validator helper.
  3. Jika valid -> panggil apiClient.post('/api/v1/[resources]', payload).
  4. Sukses -> tampilkan notifySuccess('Berhasil disimpan') & redirect/refresh tabel.
  5. Gagal -> tampilkan inline error atau notifyError(error.message).
  ```

---

### 2.4 Panduan Langkah Menambah Fitur Baru Secara Mandiri (Self-Service Guide)
Jika Anda ingin membuat modul atau fitur baru sendiri tanpa AI:
1. **Langkah 1 (Database):** Tambahkan tabel baru di migrasi/skema database sesuai kebutuhan.
2. **Langkah 2 (Backend):** Buat folder baru di `src/modules/[nama_fitur]/`, salin 4 file dari *Golden Template Backend* (DTO, Repo, Service, Controller), lalu sesuaikan nama entitas dan query databasenya.
3. **Langkah 3 (Frontend):** Buat folder halaman di `src/pages/[nama_fitur]/`, salin pola *Table View* dan *Form View*, lalu sesuaikan kolom tabel dan field form-nya.
4. **Langkah 4 (Routing):** Daftarkan rute API di router backend dan tautkan halaman baru di sidebar navigasi.

---

## 3. PEMBAGIAN TASK IMPLEMENTASI MODULAR (TASK BREAKDOWN)

> ⚠️ **ATURAN MUTLAK EKSEKUSI (SINGLE-TASK EXECUTION RULE):**  
> Setiap task diberi ID unik `TSK-IMP-xxx` dan ditautkan langsung dengan pesan **Target Git Commit** yang mematuhi standar Conventional Commits (`KB/standards/knowledge-base-git-commit-standards.md`).  
> **Agent DILARANG mengeksekusi lebih dari 1 Task ID dalam 1 giliran.** Setiap selesai 1 Task ID:
> 1. Agent memverifikasi kode (0 compile/lint error).
> 2. Agent mengirim laporan handoff dengan draf commit siap salin.
> 3. Agent **BERHENTI** dan menunggu User melakukan commit di GitHub Desktop sebelum melanjutkan ke Task ID berikutnya.

### Milestone 1: Fondasi & Baseline Setup (Stage 4)
| Task ID | Nama Tugas | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|
| `TSK-IMP-001` | Inisialisasi Project & Konfigurasi Linter/TS | `package.json`, `tsconfig.json`, `.env.example` | - | `chore(setup): inisialisasi baseline project dan konfigurasi linter` | Proyek berhasil dicompile/build tanpa error |
| `TSK-IMP-002` | Implementasi Reusable Utilities & Helpers | `src/shared/utils/*` | `TSK-IMP-001` | `feat(shared): implementasi reusable utilities dan formatters` | Unit test utilitas lolos (formatters, apiClient) |
| `TSK-IMP-003` | Migrasi Skema Database Baseline | `src/database/migrations/*` | `TSK-IMP-001` | `feat(db): siapkan migrasi skema database baseline` | Migrasi berhasil dijalankan ke database lokal |
| `TSK-IMP-004` | Pembuatan 1 Modul Acuan (*Golden Example Module*) | `src/modules/[modul_contoh]/*` | `TSK-IMP-002` | `feat(modul-acuan): buat modul contoh acuan arsitektur` | CRUD modul contoh berhasil diuji |

### Milestone 2: Fitur Bisnis Utama (Stage 5)
*Catatan: Pecah setiap modul bisnis menjadi minimal 2-3 task terpisah (Database $\to$ Backend/Logic $\to$ Frontend UI).*

| Task ID | Nama Tugas | File yang Dibuat / Diubah | Dependensi | Target Git Commit (Conventional) | Kriteria Verifikasi |
|---|---|---|---|---|---|
| `TSK-IMP-010` | [Modul Fitur 1 - Skema DB & RLS] | `src/database/migrations/*` | `TSK-IMP-004` | `feat([fitur-1]): buat tabel [fitur-1] dan kebijakan rls` | Migrasi sukses di local DB |
| `TSK-IMP-011` | [Modul Fitur 1 - Backend / Actions] | `src/modules/[fitur_1]/*` atau `src/actions/*` | `TSK-IMP-010` | `feat([fitur-1]): implementasi logic backend dan validasi zod` | Validasi input & logic lolos uji |
| `TSK-IMP-012` | [Modul Fitur 1 - Frontend UI] | `src/pages/[fitur_1]/*` atau `src/app/[fitur_1]/*` | `TSK-IMP-011` | `feat([fitur-1]): buat komponen ui form dan tampilan data` | Halaman dapat menampilkan dan menyimpan data |
| `TSK-IMP-020` | [Modul Fitur 2 - Skema DB & RLS] | `src/database/migrations/*` | `TSK-IMP-004` | `feat([fitur-2]): buat tabel [fitur-2] dan relasi foreign key` | Migrasi sukses di local DB |
| `TSK-IMP-021` | [Modul Fitur 2 - Backend / Actions] | `src/modules/[fitur_2]/*` atau `src/actions/*` | `TSK-IMP-020` | `feat([fitur-2]): implementasi logic transaksi dan validasi` | Endpoint API / Action lolos uji |
| `TSK-IMP-022` | [Modul Fitur 2 - Frontend UI] | `src/pages/[fitur_2]/*` atau `src/app/[fitur_2]/*` | `TSK-IMP-021` | `feat([fitur-2]): buat antarmuka transaksi pengguna` | Integrasi alur transaksi berfungsi mulus |

---

## 4. CHECKPOINTS, ATURAN COMMIT & MANAJEMEN RISIKO

- **Protokol 1 Task = 1 Commit = 1 Handoff:**
  1. Setiap Task ID adalah unit kerja atomik mandiri. Dilarang menggabungkan dua Task ID ke dalam satu commit.
  2. Saat satu Task ID selesai dikerjakan, Agent wajib menyajikan draf commit persis sesuai kolom **Target Git Commit** di atas pada laporan chat.
  3. User melakukan commit di GitHub Desktop. Setelah commit berhasil, User menginstruksikan Agent untuk melanjutkan ke Task ID berikutnya.
- **Mitigasi Regresi:** Dilarang mengubah file `src/shared/utils/*` tanpa memastikan modul yang sudah berjalan tidak mengalami error (*breaking changes*).
- **Uji Baseline Sebelum Commit:** Kode wajib berada dalam kondisi *runnable* (0 syntax error, 0 compile error) sebelum diajukan untuk dicommit.

