# User Stories & Acceptance Criteria

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Dokumen Induk (SRS):** [REQUIREMENTS.md (SRS IEEE 830)](./REQUIREMENTS.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. PANDUAN STRUKTUR USER STORY

Setiap User Story wajib mengikuti format Agile standar:
> **Sebagai seorang [Peran Pengguna / Aktor],**  
> **Saya ingin [Tindakan / Fitur yang dijalankan],**  
> **Agar [Nilai Bisnis / Manfaat yang diperoleh].**

Kriteria penerimaan (*Acceptance Criteria*) dirumuskan menggunakan format skenario pengujian berbasis tingkah laku (*Behavior-Driven Development / Gherkin*):
- **Given** (Kondisi awal / prasyarat pengujian)
- **When** (Aksi yang dipicu pengguna)
- **Then** (Hasil / respons yang dihasilkan oleh sistem)

---

## 2. DAFTAR USER STORIES & ACCEPTANCE CRITERIA

### Epic 1: [Nama Kelompok Fitur / Modul 1]

#### US-01: [Judul User Story 1]
- **Referensi SRS:** `SRS-FNC-001`
- **Prioritas:** [High / Medium / Low]
- **Story:**  
  Sebagai **[Peran Aktor]**,  
  Saya ingin **[tindakan yang ingin dilakukan]**,  
  Agar **[manfaat bisnis yang didapatkan]**.

- **Acceptance Criteria (Skenario Pengujian):**
  - **Skenario 1.1: Alur Sukses (*Happy Path*)**
    - *Given:* [Prasyarat sistem sebelum aksi]
    - *When:* [Pengguna melakukan aksi dengan data valid]
    - *Then:* [Sistem merespons dengan hasil sukses yang diharapkan]
  - **Skenario 1.2: Alur Penanganan Kesalahan (*Error / Edge Case*)**
    - *Given:* [Prasyarat atau kondisi data tidak valid]
    - *When:* [Pengguna melakukan aksi]
    - *Then:* [Sistem menolak dengan pesan validasi yang jelas]

---

### Epic 2: [Nama Kelompok Fitur / Modul 2]

#### US-02: [Judul User Story 2]
- **Referensi SRS:** `SRS-FNC-010`
- **Prioritas:** [High / Medium / Low]
- **Story:**  
  Sebagai **[Peran Aktor]**,  
  Saya ingin **[tindakan yang ingin dilakukan]**,  
  Agar **[manfaat bisnis yang didapatkan]**.

- **Acceptance Criteria:**
  - **Skenario 2.1: Alur Sukses**
    - *Given:* [Prasyarat]
    - *When:* [Aksi pengguna]
    - *Then:* [Respon sistem]
  - **Skenario 2.2: Alur Alternatif / Validasi**
    - *Given:* [Prasyarat]
    - *When:* [Aksi pengguna]
    - *Then:* [Respon sistem]

