# User Stories & Acceptance Criteria

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Dokumen Induk (SRS):** [REQUIREMENTS.md (SRS IEEE 830)](./REQUIREMENTS.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. PANDUAN STRUKTUR USER STORY

Setiap User Story mengikuti format Agile standar:
> **Sebagai seorang [Peran Pengguna / Aktor],**  
> **Saya ingin [Tindakan / Fitur yang dijalankan],**  
> **Agar [Nilai Bisnis / Manfaat yang diperoleh].**

Kriteria penerimaan (*Acceptance Criteria*) dirumuskan dengan format *Gherkin* (`Given - When - Then`).

---

## 2. DAFTAR USER STORIES & ACCEPTANCE CRITERIA

### Epic 1: Persiapan Data Master & Pengaturan Sistem (Admin)

#### US-01: Kelola Master Desa (dengan Batas TPS) dan Daftar Calon
- **Referensi SRS:** `SRS-FNC-001`, `SRS-FNC-002`
- **Prioritas:** High
- **Story:**  
  Sebagai **Admin**,  
  Saya ingin **mengelola daftar desa beserta jumlah TPS masing-masing (1–15) dan daftar calon beserta nomor urutnya**,  
  Agar **operator hanya dapat memilih desa, nomor TPS, dan calon yang valid sesuai data resmi**.
- **Acceptance Criteria:**
  - **Skenario 1.1: Tambah/Atur Desa dan Jumlah TPS**
    - *Given:* Admin berada di halaman Master Desa.
    - *When:* Admin menetapkan Desa Lingsar memiliki `5` TPS.
    - *Then:* Sistem menyimpan data desa dan hanya menampilkan pilihan `TPS 1` s.d. `TPS 5` untuk Desa Lingsar.
  - **Skenario 1.2: Validasi Nomor Urut Calon Ganda**
    - *Given:* Desa Lingsar sudah memiliki calon dengan Nomor Urut `1`.
    - *When:* Admin mencoba menambah calon lain di Desa Lingsar dengan Nomor Urut `1`.
    - *Then:* Sistem menolak penyimpanan dan menampilkan pesan bahwa nomor urut sudah digunakan di desa tersebut.

#### US-02: Pengaturan Jadwal Pelaksanaan & Mode Akses Operator
- **Referensi SRS:** `SRS-FNC-010`, `SRS-FNC-011`, `SRS-FNC-012`, `SRS-FNC-003`
- **Prioritas:** High
- **Story:**  
  Sebagai **Admin**,  
  Saya ingin **mengatur tanggal pelaksanaan Pilkades, memilih mode akses operator (Password, PIN, atau Link Khusus Ber-Token), serta menutup masa input secara manual**,  
  Agar **penginputan hanya terbuka pada waktu yang sah dan menggunakan metode autentikasi yang paling sesuai di lapangan**.
- **Acceptance Criteria:**
  - **Skenario 2.1: Penguncian Otomatis di Luar Tanggal Pelaksanaan**
    - *Given:* Tanggal pelaksanaan diset `2026-12-10` dan hari ini `2026-12-03`.
    - *When:* Operator membuka halaman input.
    - *Then:* Sistem menampilkan status **Penginputan Terkunci** dan menonaktifkan seluruh form simpan/submit.
  - **Skenario 2.2: Penutupan Pelaksanaan Manual oleh Admin**
    - *Given:* Tanggal hari ini sama dengan tanggal pelaksanaan dan input sedang terbuka.
    - *When:* Admin menekan tombol **Selesaikan Pelaksanaan** dan mengonfirmasi.
    - *Then:* Seluruh proses input/perubahan oleh Operator langsung terkunci seketika.

---

### Epic 2: Input Suara Live & Submit Final C1 (Operator)

#### US-03: Akses Cepat Operator dari Ponsel
- **Referensi SRS:** `SRS-FNC-012`, `SRS-INT-001`, `SRS-SEC-002`
- **Prioritas:** High
- **Story:**  
  Sebagai **Operator**,  
  Saya ingin **masuk ke form input melalui ponsel sesuai mode akses yang diaktifkan Admin (PIN, Link Khusus, atau Username/Password)**,  
  Agar **saya dapat langsung bekerja cepat di lapangan tanpa proses login yang berbelit**.
- **Acceptance Criteria:**
  - **Skenario 3.1: Masuk Menggunakan PIN / Link Ber-Token**
    - *Given:* Admin mengaktifkan mode `PIN` (atau memberikan Link Ber-Token) dan jadwal sedang `TERBUKA`.
    - *When:* Operator memasukkan PIN yang valid atau membuka Link Ber-Token.
    - *Then:* Sistem membuka halaman form input *mobile-first* dengan identitas operator tercatat.
  - **Skenario 3.2: PIN atau Token Tidak Valid**
    - *Given:* Operator memasukkan PIN salah atau token telah dinonaktifkan.
    - *When:* Operator mencoba masuk.
    - *Then:* Sistem menolak akses dan menampilkan pesan kesalahan yang jelas.

#### US-04: Input Suara Live (`DRAFT`) Tanpa Duplikasi TPS
- **Referensi SRS:** `SRS-FNC-020`, `SRS-NFR-003`
- **Prioritas:** High
- **Story:**  
  Sebagai **Operator**,  
  Saya ingin **menginput dan memperbarui perolehan suara sementara (`DRAFT`) per TPS secara bertahap**,  
  Agar **progres penghitungan suara dapat dipantau secara live tanpa menciptakan data TPS ganda**.
- **Acceptance Criteria:**
  - **Skenario 4.1: Simpan & Perbarui Draft TPS**
    - *Given:* Jadwal `TERBUKA` dan `Desa Lingsar - TPS 1` belum berstatus Submit Final.
    - *When:* Operator mengisi angka suara calon lalu menekan **Simpan Sementara (Draft)**, kemudian 1 jam kemudian mengubah angka dan menyimpannya lagi.
    - *Then:* Sistem memperbarui data `Desa Lingsar - TPS 1` yang sama (tetap 1 baris data) dengan status `DRAFT`.

#### US-05: Unggah Foto Form C1 & Submit Final Terkunci
- **Referensi SRS:** `SRS-FNC-021`, `SRS-FNC-022`, `SRS-SEC-003`
- **Prioritas:** High
- **Story:**  
  Sebagai **Operator**,  
  Saya ingin **mengunggah foto bukti Form C1 lalu menekan Submit Final**,  
  Agar **data suara TPS terkunci permanen bagi saya dan masuk ke antrean verifikasi Admin**.
- **Acceptance Criteria:**
  - **Skenario 5.1: Submit Final Sukses**
    - *Given:* Operator telah mengisi suara seluruh calon di `TPS 1` dan mengunggah foto Form C1 yang valid.
    - *When:* Operator menekan **Submit Final** dan menyetujui dialog konfirmasi.
    - *Then:* Status `TPS 1` berubah menjadi `MENUNGGU_VERIFIKASI` dan Operator tidak dapat lagi mengubah data `TPS 1`.
  - **Skenario 5.2: Submit Final Tanpa Foto C1**
    - *Given:* Operator belum mengunggah foto Form C1.
    - *When:* Operator mencoba menekan **Submit Final**.
    - *Then:* Sistem mencegah submit final dan meminta Operator mengunggah foto Form C1 terlebih dahulu.

---

### Epic 3: Verifikasi C1 & Rekapitulasi Pemenang (Admin & Publik)

#### US-06: Verifikasi dan Koreksi Data TPS Berdasarkan Foto C1
- **Referensi SRS:** `SRS-FNC-030`, `SRS-FNC-031`
- **Prioritas:** High
- **Story:**  
  Sebagai **Admin**,  
  Saya ingin **memeriksa angka suara yang disubmit Operator terhadap foto Form C1, lalu menyetujuinya atau mengoreksi jika ada kekeliruan**,  
  Agar **hanya data yang akurat dan sesuai bukti fisik Form C1 yang berstatus Valid**.
- **Acceptance Criteria:**
  - **Skenario 6.1: Persetujuan Data Sesuai C1**
    - *Given:* Admin membuka data `TPS 1` berstatus `MENUNGGU_VERIFIKASI` dan foto C1 cocok dengan angka input.
    - *When:* Admin menekan tombol **Setujui / Verifikasi**.
    - *Then:* Status `TPS 1` berubah menjadi `TERVERIFIKASI` dan masuk ke hitungan **Data Valid**.
  - **Skenario 6.2: Koreksi Data oleh Admin**
    - *Given:* Admin menemukan salah ketik angka atau foto C1 tidak sesuai pada `TPS 1`.
    - *When:* Admin memperbarui angka suara / mengganti foto C1 dan menyimpan verifikasi.
    - *Then:* Sistem menyimpan data koreksi Admin, mencatat log audit perubahan, dan menandai `TPS 1` sebagai `TERVERIFIKASI`.

#### US-07: Pantau Rekapitulasi Suara & Daftar Pemenang per Desa
- **Referensi SRS:** `SRS-FNC-040`, `SRS-FNC-041`, `SRS-INT-003`
- **Prioritas:** High
- **Story:**  
  Sebagai **Admin maupun Publik**,  
  Saya ingin **melihat rekapitulasi perolehan suara (tabel & grafik) serta daftar pemenang di setiap desa dengan status Sementara atau Valid yang jelas**,  
  Agar **hasil pemilihan dapat dipantau secara transparan tanpa menimbulkan kesalahpahaman terhadap data yang belum diverifikasi**.
- **Acceptance Criteria:**
  - **Skenario 7.1: Tampilan Status Sementara vs Valid**
    - *Given:* Desa A baru memiliki 2 dari 5 TPS yang berstatus `TERVERIFIKASI` dan 1 TPS masih `DRAFT`.
    - *When:* Pengunjung membuka halaman Rekap Desa A.
    - *Then:* Sistem menampilkan total suara dengan badge tegas **Data Sementara** dan menunjukkan rincian progres verifikasi TPS (`2/5 TPS Terverifikasi`).
  - **Skenario 7.2: Penetapan Pemenang Valid**
    - *Given:* Seluruh TPS di Desa B (`5/5 TPS`) sudah berstatus `TERVERIFIKASI`.
    - *When:* Pengunjung membuka daftar pemenang per desa.
    - *Then:* Sistem menampilkan calon dengan suara tertinggi di Desa B sebagai pemenang dengan badge **Valid / Terverifikasi**.
