# TEMPLAT PRAKTIS DOKUMEN HCD PLAN & CONTEXT OF USE SPECIFICATION
**(Berdasarkan Standar ISO 9241-210:2010 - Human-Centred Design for Interactive Systems)**

> **Petunjuk Penggunaan:**
> Templat ini dirancang dalam format Markdown siap pakai yang terdiri dari 2 dokumen terintegrasi:
> 1. **Bagian A: Human-Centred Design (HCD) Plan** (Rencana Pengelolaan & Aktivitas HCD)
> 2. **Bagian B: Context of Use Specification** (Spesifikasi Konteks Penggunaan)
> 
> Hapus teks petunjuk berhuruf miring _[Teks Petunjuk]_ dan isi sesuai dengan informasi proyek Anda.

---

# BAGIAN A: HUMAN-CENTRED DESIGN (HCD) PLAN

```
================================================================================
DOKUMEN RENCANA DESAIN BERPUSAT PADA MANUSIA (HCD PLAN)
Nama Proyek   : [Nama Proyek / Sistem]
Kode Proyek   : [Kode Proyek]
Versi Dokumen : 1.0
Tanggal       : [YYYY-MM-DD]
Manajer HCD   : [Nama Manajer HCD / UX Lead]
================================================================================
```

---

## 1. Pendahuluan & Tujuan HCD Plan

### 1.1 Tujuan Dokumen
Dokumen HCD Plan ini menentukan strategi, sumber daya, jadwal, serta prosedur integrasi aktivitas *Human-Centred Design* (HCD) ke dalam siklus hidup pengembangan sistem (*Software/System Development Life Cycle* - SDLC) sesuai standar **ISO 9241-210:2010** [15, 48].

### 1.2 Alasan & Justifikasi Bisnis HCD (Business Rationale)
_[Jelaskan alasan ekonomi dan sosial penerapan HCD untuk proyek ini [27, 28, 99, 100]]:_
* **Efisiensi Operasional & Produktivitas**: Mengurangi waktu penyelesaian tugas dan tingkat kesalahan pengguna [28].
* **Pengurangan Biaya Pelatihan & Dukungan**: Meminimalkan biaya *help-desk* dan materi pelatihan [27, 28].
* **Manajemen Risiko Usability**: Mencegah kegagalan adopsi sistem atau penolakan oleh pengguna [28, 49].
* **Aksesibilitas & Kepatuhan Hukum**: Memastikan sistem dapat digunakan oleh pengguna dengan rentang kemampuan yang luas [17, 28].

---

## 2. Tim Multidisiplin & Alokasi Peran (HCD Team)

Sesuai ISO 9241-210 Klausa 4.7, tim HCD terdiri dari berbagai keahlian dan perspektif [45, 46]:

| Peran Tim | Penanggung Jawab (Nama/Jabatan) | Keahlian & Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **HCD / Usability Lead** | _[Nama]_ | Pengelolaan aktivitas HCD, evaluasi usability, dan kepatuhan standar [46]. |
| **User Researcher / Analyst** | _[Nama]_ | Riset pengguna, riset konteks penggunaan, dan penyusunan persona [46]. |
| **UI/UX & Visual Designer** | _[Nama]_ | Desain antarmuka, arsitektur informasi, dan pembuatan prototipe [46]. |
| **Representative Users / SMEs** | _[Nama/Grup]_ | Perwakilan pengguna akhir dan pakar domain bisnis/tugas [46]. |
| **Software / Systems Engineer** | _[Nama]_ | Integrasi teknis, kelayakan arsitektur, dan pembuatan sistem [47]. |
| **Accessibility Specialist** | _[Nama]_ | Memastikan kepatuhan terhadap standar aksesibilitas (ISO 9241-171/WCAG) [46]. |

---

## 3. Integrasi HCD ke dalam Siklus Hidup Proyek (SDLC Integration)

### 3.1 Kerangka Kerja SDLC
* **Metodologi Pengembangan**: _[Pilih: Agile / Scrum / Waterfall / Incremental / Hybrid [13, 58]]_
* **Prosedur Iterasi**: Iterasi HCD dilaksanakan pada setiap *sprint/fase* untuk meminimalkan ketidakpastian desain secara bertahap [37, 38].

### 3.2 Jadwal Milestones & Alokasi Waktu Iterasi

```
+-----------------------------------------------------------------------------------+
| Jadwal Milestones Utama HCD                                                       |
+---------------------+-------------------+------------------+----------------------+
| Fase HCD            | Output Utama      | Target Tanggal   | Alokasi Sumber Daya  |
+---------------------+-------------------+------------------+----------------------+
| 1. Context of Use   | Dokumen CoU Spec  | [YYYY-MM-DD]     | [Anggaran/Jam Kerja] |
| 2. User Requirements| Dokumen User Req  | [YYYY-MM-DD]     | [Anggaran/Jam Kerja] |
| 3. Design Solutions | Wireframe/Proto   | [YYYY-MM-DD]     | [Anggaran/Jam Kerja] |
| 4. User Evaluation  | Laporan Evaluasi  | [YYYY-MM-DD]     | [Anggaran/Jam Kerja] |
+---------------------+-------------------+------------------+----------------------+
```

---

## 4. Metodologi Aktivitas Utama HCD

Rencana pelaksanaan 4 aktivitas utama HCD (ISO 9241-210 Klausa 6) [55]:

```
   +-----------------------------------------------------------------+
   |                     Siklus Aktivitas HCD                        |
   |                                                                 |
   |   [1. Understand Context]  ---->  [2. Specify Requirements]     |
   |             ^                                   |               |
   |             |                                   v               |
   |   [4. Evaluate Design]     <----  [3. Produce Solutions]        |
   +-----------------------------------------------------------------+
```

### 4.1 Aktivitas 1: Memahami & Menentukan Konteks Penggunaan (Context of Use)
* **Metode Pengumpulan Data**: _[Wawancara pengguna / Observasi lapangan / Survei / Contextual Inquiry [59, 60]]_
* **Deliverable**: Dokumen *Context of Use Specification* (Lihat Bagian B).

### 4.2 Aktivitas 2: Menentukan Kebutuhan Pengguna (User Requirements)
* **Kriteria Usability Terukur (Measurable Usability Objectives)** [68]:
  * *Effectiveness*: [Misal: 95% pengguna berhasil menyelesaikan transaksi tanpa bantuan [18, 68]].
  * *Efficiency*: [Misal: Waktu rata-rata penyelesaian tugas < 2 menit [19]].
  * *Satisfaction*: [Misal: Skor System Usability Scale (SUS) > 85 [22, 68]].

### 4.3 Aktivitas 3: Menghasilkan Solusi Desain (Design Solutions)
* **Strategi Prototipe**: _[Paper Mock-ups / Wireframe Interactive (Low-Fi) / Prototype Interactive (High-Fi) [72, 79]]_
* **Prinsip Dialog UI**: Menerapkan 7 prinsip dialog ISO 9241-110 (*Suitability for task, Self-descriptiveness, Conformity with user expectations, Suitability for learning, Controllability, Error tolerance, Individualization*) [73, 74].

### 4.4 Aktivitas 4: Evaluasi Desain terhadap Kebutuhan (User-Centred Evaluation)
* **Metode Evaluasi Pengguna**: _[Usability Testing terpandu / Field Validation / Inspection-based Evaluation (Heuristic Evaluation) [89, 91, 93]]_
* **Metode Evaluasi Jangka Panjang**: Pemantauan log aplikasi, *help-desk reports*, dan survei pasca-implementasi [92, 95, 96].

---

## 5. Manajemen Risiko Usability & Komunikasi Trade-Offs

### 5.1 Prosedur Komunikasi & Umpan Balik Tim
_[Jelaskan bagaimana hasil evaluasi usability dikomunikasikan kepada tim pengembang dan pemangku kepentingan [51, 82, 83]]._

### 5.2 Resolusi Konflik & Trade-Offs
Ketika terjadi konflik antara kebutuhan pengguna, batas teknis, atau biaya [69]:
1. Dokumentasikan faktor dan bobot argumen dari perspektif manusia dan teknis [70].
2. Prioritaskan faktor keselamatan (*safety*), aksesibilitas, dan efisiensi tugas kritis [43, 62].

---

## 6. Lembar Penilaian Kepatuhan / HCD Checklist (Lampiran ISO 9241-210 Annex B)

```
| Klausa | Persyaratan / Rekomendasi ISO 9241-210 | Berlaku (Y/N) | Kepatuhan (Y/N) | Catatan / Metode Verification |
| :--- | :--- | :---: | :---: | :--- |
| **4.2** | Desain didasarkan pemahaman eksplisit pengguna, tugas, & lingkungan | Y | [ ] | _[Diuji via Context of Use Spec]_ |
| **4.3** | Keterlibatan aktif pengguna sepanjang pengembangan | Y | [ ] | _[Diuji via jadwal user testing]_ |
| **4.4** | Desain diarahkan & disempurnakan via evaluasi berpusat pengguna | Y | [ ] | _[Diuji via Laporan Evaluasi Usability]_ |
| **4.5** | Proses pengembangan bersifat iteratif | Y | [ ] | _[Diuji via Sprint / Cycle Logs]_ |
| **4.6** | Memperhatikan seluruh Pengalaman Pengguna (User Experience) | Y | [ ] | _[Termasuk dokumentasi & support]_ |
| **4.7** | Tim memiliki keterampilan & perspektif multidisiplin | Y | [ ] | _[Diuji via Matriks Tim HCD]_ |
| **5.1** | HCD direncanakan & diintegrasikan ke seluruh fase SDLC | Y | [ ] | _[Dokumen HCD Plan ini]_ |
| **5.5** | Alokasi waktu memadai untuk iterasi & umpan balik pengguna | Y | [ ] | _[Diuji via WBS / Project Schedule]_ |
```

---
---

# BAGIAN B: CONTEXT OF USE SPECIFICATION

```
================================================================================
DOKUMEN SPESIFIKASI KONTEKS PENGGUNAAN (CONTEXT OF USE SPECIFICATION)
Nama Proyek   : [Nama Proyek / Sistem]
Dokumen Ref   : [Nomor Referensi HCD Plan]
Versi Dokumen : 1.0
Tanggal       : [YYYY-MM-DD]
Penyusun      : [Nama User Researcher / UX Analyst]
================================================================================
```

---

## 1. Pengguna & Pemangku Kepentingan (Users & Stakeholders)

Sesuai ISO 9241-210 Klausa 6.2.2 a) & b), identifikasi seluruh kelompok pengguna dan pemangku kepentingan [60, 61]:

### 1.1 Matriks Kelompok Pengguna
* **Pengguna Primer (Primary Users)**: Pengguna yang berinteraksi langsung secara rutin dengan sistem [24].
* **Pengguna Sekunder (Secondary Users)**: Pengguna yang menggunakan sistem secara berkala atau melalui perantara (misal: pengawas, administrator).
* **Pengguna Tersier / Stakeholder**: Pihak yang terpengaruh oleh output sistem (misal: manajemen, pelanggan akhir) [23, 32].

### 1.2 Profil Karakteristik Pengguna (User Profiles / Personas)

```
================================================================================
PROFIL KELOMPOK PENGGUNA: [Nama Kelompok Pengguna, misal: Operator Lapangan]
================================================================================
1. Demografi & Pendidikan : [Rentang usia, tingkat pendidikan, bahasa utama]
2. Pengalaman Teknis      : [Tingkat kemahiran komputer/smartphone: Pemula/Menengah/Mahir]
3. Pengalaman Domain      : [Lama pengalaman kerja di domain terkait]
4. Karakteristik Fisik    : [Atribut fisik, keterbatasan penglihatan/pendengaran/motorik]
5. Aksesibilitas          : [Kebutuhan alat bantu (screen reader, kontras tinggi, dll) [17, 61]]
6. Sikap & Motivasi       : [Tingkat motivasi, preferensi kerja, potensi kecemasan teknologi]
================================================================================
```

---

## 2. Tujuan & Tugas Pengguna (Goals & Tasks)

Sesuai ISO 9241-210 Klausa 6.2.2 c), pendefinisian tugas difokuskan pada apa yang ingin dicapai pengguna (*goals*), bukan fitur teknis sistem [19, 23, 62].

### 2.1 Deskripsi Tugas Utama

| ID Tugas | Nama Tugas | Tujuan Pengguna (*Goal*) | Frekuensi & Durasi | Ketergantungan Tugas (*Dependencies*) |
| :--- | :--- | :--- | :--- | :--- |
| **TSK-01** | _[Nama Tugas]_ | _[Tujuan akhir yang ingin dicapai [19]]_ | Harian / 5 menit | Membutuhkan input dari TSK-00 |
| **TSK-02** | _[Nama Tugas]_ | _[Tujuan akhir yang ingin dicapai [19]]_ | Bulanan / 30 menit | Mandiri |

### 2.2 Analisis Risiko Tugas & Dampak Buruk (Health, Safety, & Error Risk)
_[Identifikasi risiko jika tugas gagal dilakukan atau terjadi kesalahan input [62]]:_
* **Risiko Kesehatan & Keselamatan**: _[Misal: Potensi beban mental berlebih, kelelahan mata, atau stres operasional [28, 62]]._
* **Risiko Kesalahan Operasional**: _[Misal: Potensi transaksi ganda, salah pilih data, atau kebocoran data [62]]._

---

## 3. Lingkungan Penggunaan Sistem (Environment Descriptions)

Sesuai ISO 9241-210 Klausa 6.2.2 d), lingkungan sistem dibagi menjadi tiga aspek utama [63]:

### 3.1 Lingkungan Teknis (Technical Environment)
* **Perangkat Keras (Hardware)**: _[Spesifikasi perangkat, ukuran layar, input device (keyboard/touchscreen/scanner) [63]]._
* **Perangkat Lunak (Software & OS)**: _[Sistem operasi, versi browser, aplikasi pendukung, perangkat integrasi [63]]._
* **Jaringan & Infrastruktur**: _[Kondisi koneksi internet (online/offline/intermiten), bandwidth [63]]._

### 3.2 Lingkungan Fisik (Physical Environment)
* **Kondisi Pencahayaan**: _[Sinar matahari langsung, ruangan redup, kilau layar [63]]._
* **Kondisi Kebisingan & Suara**: _[Lingkungan bising, ruangan hening [63]]._
* **Tata Ruang & Furnitur**: _[Penggunaan berdiri/duduk, posisi kerja fleksibel/mobilitas tinggi [63]]._
* **Faktor Lingkungan Lain**: _[Suhu udara, kelembaban, penggunaan sarung tangan [63]]._

### 3.3 Lingkungan Sosial & Organisasi (Social & Organizational Environment)
* **Praktik Kerja & Prosedur**: _[SOP organisasi, tingkat tekanan waktu / kejar target [63]]._
* **Struktur Organisasi**: _[Tingkat pengawasan, pembagian wewenang, kerja tim [63]]._
* **Budaya & Akses Bantuan**: _[Ketersediaan tim support / rekan kerja untuk membantu saat kesulitan [63]]._

---

## 4. Implikasi Desain & Sasaran Kualitas (Design Implications)

Berdasarkan konteks penggunaan di atas, berikut adalah implikasi langsung terhadap solusi desain yang harus dipenuhi [33, 64, 68]:

| Aspek Konteks | Temuan Konteks Penggunaan | Implikasi Langsung pada Desain UI/UX |
| :--- | :--- | :--- |
| **Pengguna** | Kemahiran teknologi bervariasi | UI harus *self-descriptive*, petunjuk jelas, & bebas jargon [74]. |
| **Lingkungan Fisik**| Digunakan di luar ruangan (cahaya terik) | Menggunakan skema warna kontras tinggi [63]. |
| **Tugas** | Tugas dilakukan di bawah tekanan waktu | Meminimalkan jumlah klik dan sediakan pintasan (*shortcuts*) [62, 74]. |
| **Teknis** | Koneksi internet tidak stabil | Menyediakan fitur *offline mode* dan sinkronisasi otomatis [63]. |

---

```
================================================================================
LEMBAR PERSETUJUAN DOKUMEN
================================================================================
Disusun Oleh,            Diperiksa Oleh,          Disetujui Oleh,

(___________________)    (___________________)    (___________________)
User Researcher / Analyst HCD / Usability Lead    Project Manager / Sponsor
Tanggal:                 Tanggal:                 Tanggal:
================================================================================
```
