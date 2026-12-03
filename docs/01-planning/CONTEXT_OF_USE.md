# Context of Use Specification & HCD Plan (ISO 9241-210)

**Proyek:** Sistem Informasi Rekapitulasi Pilkades Lombok Barat (Pilkades Lobar)  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Rekayasa:** ISO 9241-210:2010 (Human-Centred Design for Interactive Systems)  
**Dokumen Induk (SyRS/SRS):** [SCOPE.md](./SCOPE.md) & [REQUIREMENTS.md](./REQUIREMENTS.md)  
**Terakhir Diperbarui:** 2026-12-03

---

## 1. HUMAN-CENTRED DESIGN (HCD) PLAN (ISO 9241-210 Klausa 5)

### 1.1 Sasaran Usability Terukur (Measurable Usability Objectives)
- **Effectiveness (Akurasi & Kelengkapan):** $\ge 95\%$ operator lapangan mampu memilih desa/TPS, menginput suara seluruh calon, mengunggah foto C1, dan melakukan submit final tanpa bantuan teknis Admin.
- **Efficiency (Sumber Daya & Kecepatan):** Durasi penyelesaian 1 kali submit final beserta unggah foto C1 di ponsel ditargetkan $\le 2\text{ menit}$.
- **Satisfaction (Kepuasan Pengguna):** Alur input terasa ringkas (setara kesederhanaan formulir digital) dengan kejelasan status TPS (Draft, Menunggu Verifikasi, Terverifikasi).

### 1.2 Prosedur Evaluasi Berpusat pada Pengguna (User-Centred Evaluation Plan)
- **Metode Evaluasi Desain:** Review wireframe dan alur layar *mobile-first* bersama Project Owner pada Stage 2 (*UI/UX Design Review Gate*) dan simulasi uji alur end-to-end pada Stage 6.
- **Kepatuhan Aksesibilitas:** Kontras warna memenuhi WCAG 2.1 Level AA agar teks dan status tetap terbaca jelas di bawah cahaya luar ruangan.

---

## 2. SPESIFIKASI KONTEKS PENGGUNAAN (CONTEXT OF USE SPECIFICATION - Klausa 6.2)

### 2.1 Pengguna & Pemangku Kepentingan (Users & Stakeholders)
- **Pengguna Primer (Primary Users):** Operator TPS/Desa yang melakukan input perolehan suara dan unggah foto Form C1 langsung dari lokasi penghitungan menggunakan ponsel.
- **Pengguna Sekunder (Secondary Users):** Admin Sistem yang menyiapkan data master, jadwal, mode akses, serta memverifikasi dan mengoreksi hasil input Operator.
- **Pengguna Tersier / Stakeholders:** Pimpinan daerah, panitia Pilkades kabupaten, dan masyarakat umum yang memantau rekapitulasi hasil sementara/valid dan pemenang per desa.

### 2.2 Profil Karakteristik Pengguna (User Personas & Profiles)
| Atribut Pengguna | Operator Lapangan (TPS/Desa) | Admin Sistem | Publik / Pemantau |
|---|---|---|---|
| **Peran / Jabatan** | Petugas input desa/TPS | Koordinator / Administrator pusat | Pimpinan / Masyarakat |
| **Tingkat Kemahiran Komputer** | Pemula – Menengah (terbiasa HP/WhatsApp) | Menengah – Mahir | Pemula – Menengah |
| **Keterbatasan / Aksesibilitas** | Menggunakan layar HP kecil, satu tangan, sering di bawah pencahayaan luar ruangan | Menggunakan laptop/desktop maupun HP untuk verifikasi cepat | Menggunakan berbagai perangkat (HP/desktop) |
| **Motivasi & Sikap Kerja** | Butuh input cepat, tidak ribet login rumit, yakin data tidak hilang/ganda | Butuh antrean verifikasi jelas, foto C1 mudah di-zoom, dan status akurat | Butuh ringkasan pemenang dan status data (sementara vs valid) yang jujur |

### 2.3 Tujuan & Tugas Pengguna (Goals & Tasks)
| ID Tugas | Nama Tugas Utama | Sasaran Pengguna (*Goal*) | Frekuensi & Durasi | Risiko Kesalahan (*Task Risk*) |
|---|---|---|---|---|
| `TSK-01` | Akses & Pilih Desa/TPS | Masuk ke form input sesuai mode aktif & memilih Desa + TPS yang tepat | 1x per sesi (~15 detik) | Salah pilih TPS atau mengakses di luar jadwal |
| `TSK-02` | Input Suara Live (`DRAFT`) | Menyimpan pembaruan perolehan suara secara berkala selama penghitungan | 1–5x per TPS (~30 detik) | Salah ketik angka suara atau tidak sengaja menekan submit final |
| `TSK-03` | Unggah Foto C1 & Submit Final | Mengunggah foto bukti Form C1 yang jelas dan mengunci data suara final | 1x per TPS (~1 menit) | Foto buram/terpotong atau duplikasi pengiriman |
| `TSK-04` | Verifikasi & Koreksi C1 (Admin) | Membandingkan angka dengan foto C1, menyetujui atau mengoreksi data keliru | Berkala pada hari-H (~1 menit/TPS) | Meloloskan angka yang tidak cocok dengan Form C1 |
| `TSK-05` | Pantau Rekap & Pemenang | Melihat tabel/grafik perolehan suara per desa & pemenang beserta statusnya | Berulang kali (~30 detik) | Salah menafsirkan data sementara sebagai hasil final |

### 2.4 Lingkungan Penggunaan (Context Environment)
- **Lingkungan Teknis:** Ponsel Android/iOS (lebar layar 360px–430px) dengan browser Chrome/Safari sebagai perangkat utama Operator; Laptop/Desktop + Ponsel untuk Admin; koneksi seluler 3G/4G yang berpotensi tidak stabil di beberapa desa.
- **Lingkungan Fisik:** Area TPS/balai desa dengan pencahayaan terang atau sore hari yang redup, situasi ramai saat penghitungan suara.
- **Lingkungan Sosial & Organisasi:** Tekanan waktu tinggi (*time pressure*) saat penghitungan suara selesai; kebutuhan kepastian bahwa data sudah masuk dan tidak tertimpa.

### 2.5 Implikasi Langsung pada Desain UI/UX (Design Implications)
| Temuan Konteks Penggunaan | Implikasi Wajib pada Desain UI/UX (Stage 2) |
|---|---|
| Operator memakai HP di lapangan | Tata letak *mobile-first* 1 kolom, tombol sentuh besar ($\ge 44\text{px}$), input angka menggunakan *numeric keypad* (`inputMode="numeric"`). |
| Risiko salah tekan Submit Final sebelum selesai | Pisahkan tombol **"Simpan Sementara (Draft)"** dan **"Submit Final + Kunci Data"** (dilengkapi dialog konfirmasi sebelum mengunci). |
| Koneksi seluler fluktuatif & foto C1 berukuran besar | Kompresi gambar otomatis di sisi klien (*client-side*) sebelum upload + indikator progres unggah yang jelas. |
| Admin perlu membandingkan angka dengan foto C1 | Sediakan tampilan *preview* foto Form C1 yang dapat diperbesar (*zoom/pan*) berdampingan/di atas form koreksi angka. |
| Publik melihat data yang belum tentu final | Tampilkan badge warna & label tegas: **Sementara (Belum Terverifikasi)** vs **Valid (Terverifikasi Admin)** pada setiap desa dan grafik. |
