# Context of Use Specification & HCD Plan (ISO 9241-210)

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** ISO 9241-210:2010 (Human-Centred Design for Interactive Systems)  
**Dokumen Induk (SyRS/SRS):** [SCOPE.md](./SCOPE.md) & [REQUIREMENTS.md](./REQUIREMENTS.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. HUMAN-CENTRED DESIGN (HCD) PLAN (ISO 9241-210 Klausa 5)

### 1.1 Sasaran Usability Terukur (Measurable Usability Objectives)
- **Effectiveness (Akurasi & Kelengkapan):** [Target persentase pengguna berhasil menyelesaikan tugas mandiri tanpa panduan, misal: $\ge 90\%$].
- **Efficiency (Sumber Daya & Kecepatan):** [Target durasi waktu rata-rata penyelesaian alur tugas utama, misal: $\le 2\text{ menit}$].
- **Satisfaction (Kepuasan Pengguna):** [Target skor kenyamanan pengguna, misal: skor System Usability Scale (SUS) $\ge 75$].

### 1.2 Prosedur Evaluasi Berpusat pada Pengguna (User-Centred Evaluation Plan)
- **Metode Evaluasi Desain:** [Review wireframe/prototipe interaktif bersama Project Owner di Stage 2].
- **Kepatuhan Aksesibilitas:** [Target standar aksesibilitas, misal: WCAG 2.1 Level AA / ISO 9241-171].

---

## 2. SPESIFIKASI KONTEKS PENGGUNAAN (CONTEXT OF USE SPECIFICATION - Klausa 6.2)

### 2.1 Pengguna & Pemangku Kepentingan (Users & Stakeholders)
- **Pengguna Primer (Primary Users):** [Pengguna yang berinteraksi langsung secara rutin dengan sistem].
- **Pengguna Sekunder (Secondary Users):** [Pengguna berkala atau administrator/pengawas sistem].
- **Pengguna Tersier / Stakeholders:** [Pihak penerima manfaat dari output sistem].

### 2.2 Profil Karakteristik Pengguna (User Personas & Profiles)
| Atribut Pengguna | Kelompok Pengguna 1 | Kelompok Pengguna 2 |
|---|---|---|
| **Peran / Jabatan** | [Peran 1] | [Peran 2] |
| **Tingkat Kemahiran Komputer** | [Pemula / Menengah / Mahir] | [Pemula / Menengah / Mahir] |
| **Keterbatasan Fisik / Aksesibilitas** | [Kebutuhan alat bantu/kontras tinggi jika ada] | [Kebutuhan khusus jika ada] |
| **Motivasi & Sikap Kerja** | [Kebutuhan kecepatan / kemudahan navigasi] | [Kebutuhan pelaporan akurat] |

### 2.3 Tujuan & Tugas Pengguna (Goals & Tasks)
| ID Tugas | Nama Tugas Utama | Sasaran Pengguna (*Goal*) | Frekuensi & Durasi | Risiko Kesalahan (*Task Risk*) |
|---|---|---|---|---|
| `TSK-01` | [Nama Tugas 1] | [Tujuan akhir yang ingin dicapai pengguna] | [Harian / Mingguan] | [Dampak jika input salah atau gagal] |
| `TSK-02` | [Nama Tugas 2] | [Tujuan akhir yang ingin dicapai pengguna] | [Berkala] | [Dampak kesalahan] |

### 2.4 Lingkungan Penggunaan (Context Environment)
- **Lingkungan Teknis:** [Perangkat keras target (desktop, tablet, mobile smartphone), resolusi layar minimum, browser, dan kondisi koneksi internet].
- **Lingkungan Fisik:** [Kondisi pencahayaan (ruangan kantor / luar ruangan terik), kebisingan, dan mobilitas saat menggunakan sistem].
- **Lingkungan Sosial & Organisasi:** [SOP kerja yang berlaku, tingkat tekanan batas waktu (*time pressure*), dan ketersediaan bantuan/support].

### 2.5 Implikasi Langsung pada Desain UI/UX (Design Implications)
| Temuan Konteks Penggunaan | Implikasi Wajib pada Desain UI/UX (Stage 2) |
|---|---|
| [Temuan karakteristik pengguna] | [Dampak ke antarmuka, misal: tata letak sederhana, tombol aksi kontras tinggi] |
| [Temuan lingkungan teknis] | [Dampak ke antarmuka, misal: desain responsif mobile-first, loading state jelas] |
| [Temuan risiko kesalahan tugas] | [Dampak ke antarmuka, misal: dialog konfirmasi sebelum hapus, pesan error solutif] |

