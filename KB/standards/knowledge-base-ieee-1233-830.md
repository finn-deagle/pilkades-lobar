# Knowledge Base Pengembangan Sistem: Standar IEEE 1233 (SyRS) & IEEE 830 (SRS)

## Ringkasan Eksekutif & Pengantar

Dokumen *Knowledge Base* ini disusun berdasarkan dua standar resmi IEEE utama dalam rekayasa kebutuhan (*requirements engineering*):
1. **IEEE Std 1233-1998**: *IEEE Guide for Developing System Requirements Specifications* (SyRS)
2. **IEEE Std 830-1998**: *IEEE Recommended Practice for Software Requirements Specifications* (SRS)

Penetapan kebutuhan yang sistematis, terstruktur, dan dapat diverifikasi merupakan fondasi suksesnya siklus hidup pengembangan sistem dan perangkat lunak (*System & Software Development Life Cycle* - SDLC). Dokumen ini memberikan panduan komprehensif mulai dari pemahaman tingkat sistem (*system-level*) hingga spesifikasi tingkat perangkat lunak (*software-level*).

---

## 1. Matriks Perbandingan Utuh: IEEE 1233 vs IEEE 830

| Dimensi Rekayasa | IEEE Std 1233-1998 (SyRS) | IEEE Std 830-1998 (SRS) |
| :--- | :--- | :--- |
| **Nama Dokumen** | *System Requirements Specification* (SyRS) | *Software Requirements Specification* (SRS) |
| **Status Standar** | *Guide* (Panduan Ilmiah & Metodologis) | *Recommended Practice* (Praktik Terpilih/Direkomendasikan) |
| **Fokus Utama** | Sistem secara utuh (*Hardware*, *Software*, Manusia, Fasilitas, Lingkungan, Operasional) | Produk perangkat lunak spesifik (*Software Product / Program*) |
| **Posisi dalam Hirarki SDLC** | Dihasilkan lebih awal pada fase analisis sistem (Tingkat Atas / *Top-level*) | Dihasilkan dari alokasi fungsi sistem ke komponen perangkat lunak |
| **Audiens Utama** | Pelanggan, Manajer Sistem, Insinyur Lintas Disiplin (*System/Hardware/Software Engineers*) | Pelanggan Perangkat Lunak, Pengembang Perangkat Lunak (*Developers/Testers*) |
| **Elemen Penyusun Utama** | *Capabilities*, *Conditions*, dan *Constraints* | *Functions*, *External Interfaces*, *Performance*, *Attributes*, *Design Constraints* |
| **Peran Utama** | Jembatan komunikasi kebutuhan sistem & pembatas lingkup eksternal sistem | Dasar kesepakatan kontrak (*contractual baseline*) pengembangan perangkat lunak |
| **Fokus Bebas Desain** | Mencegah penyebutan metode/arsitektur implementasi teknis tertentu | Mencegah penyebutan arsitektur internal modul, *data structure*, atau *algorithm* |

---

## 2. IEEE Std 1233-1998: System Requirements Specification (SyRS)

### 2.1 Definisi & Konsep Dasar SyRS
* **Definisi SyRS**: Kumpulan informasi terstruktur yang mewujudkan seluruh kebutuhan sistem. SyRS berfungsi sebagai deskripsi *"black-box"* mengenai apa yang harus dilakukan oleh sistem dalam berinteraksi dengan lingkungan eksternalnya.
* **Sistem (System)**: Kelompok interdependen dari manusia, objek, dan prosedur yang dibentuk untuk mencapai tujuan operasional tertentu dengan menjalankan fungsi-fungsi spesifik (mencakup peralatan, materi, perangkat lunak, dokumentasi, dan personel).
* **Analis (Analyst)**: Anggota komunitas teknis yang terampil mendefinisikan masalah, menganalisis, dan merumuskan kebutuhan.
* **Raw Requirement**: Kebutuhan mentah dari pelanggan/lingkungan yang belum dianalisis dan dirumuskan menjadi *well-formed requirement*.

### 2.2 Properti Utama Set Kebutuhan Sistem (SyRS Properties)
1. **Unique Set**: Setiap kebutuhan hanya dinyatakan satu kali.
2. **Normalized**: Tidak ada kebutuhan yang tumpang tindih (*overlap*).
3. **Linked Set**: Hubungan eksplisit didefinisikan antar kebutuhan untuk membentuk sistem yang utuh.
4. **Complete**: Mencakup seluruh kebutuhan yang diidentifikasi pelanggan serta kebutuhan turunan (*derived requirements*).
5. **Consistent**: Tidak ada kontradiksi dalam tingkat detail, gaya penulisan, maupun konten.
6. **Bounded**: Batasan, ruang lingkup, dan konteks sistem terdefinisi dengan jelas.
7. **Modifiable**: Mudah diubah tanpa merusak struktur dan konsistensi.
8. **Configurable**: Versi dokumen dipelihara dari waktu ke waktu (*baseline control*).
9. **Granular**: Berada pada tingkat abstraksi yang tepat sesuai skala sistem.

### 2.3 Lingkungan & Faktor Pengaruh Eksternal (External Influences)
Pengembangan SyRS dipengaruhi oleh tiga agen eksternal utama:
* **Pelanggan (Customer)**: Menyediakan *raw requirements* melalui dokumen pendahulu seperti *Concept of Operations* (ConOps), *System Concept*, *Marketing Specification*, *Request for Proposal* (RFP), dan *Interface Control Document* (ICD).
* **Lingkungan (Environment)**:
  * *Political*: Hukum, regulasi pemerintah, lisensi, hak cipta, isu lingkungan/keselamatan.
  * *Market*: Kondisi pasar, ekspektasi distribusi, kompetitor (fitur, harga, keandalan, durabilitas).
  * *Standards & Technical Policies*: Standar keselamatan industri (misal: UL, kode kelistrikan), standar keandalan (MTBF, MTTR).
  * *Cultural*: Nilai, budaya masyarakat, dan kebiasaan pengguna wilayah target.
  * *Organizational*: Politik internal, budaya perusahaan, dan visi bisnis.
  * *Physical*: Suhu, kelembapan, radiasi, tekanan, getaran, dan paparan kimia.
* **Komunitas Teknis (Technical Community)**: Tim perancang, pengembang, penguji, integrasi, dan pemelihara yang memberikan umpan balik teknis (*technical feedback*).

### 2.4 Anatomi Kebutuhan Terstruktur (*Well-Formed Requirement*)
Kebutuhan terstruktur (*well-formed requirement*) adalah pernyataan kapabilitas sistem yang dapat divalidasi, harus dipenuhi untuk menyelesaikan masalah pelanggan, serta dikualifikasikan oleh kondisi terukur dan dibatasi oleh *constraints*.

Anatomi penyusunnya meliputi:
1. **Capabilities (Kapabilitas)**: Kemampuan inti tentang apa yang harus dilakukan sistem. Harus bersifat independen dari solusi (*solution-independent*).
   * *Contoh*: "Sistem harus memindahkan penumpang antara lokasi A dan lokasi B."
2. **Conditions (Kondisi)**: Atribut kualitatif atau kuantitatif terukur yang memperjelas kapabilitas.
   * *Contoh*: "Kecepatan jelajah (*cruising speed*) sebesar $200\text{ km/jam}$."
3. **Constraints (Batasan)**: Batasan absolut yang imposed oleh situasi, hukum, atau teknologi yang mempersempit ruang solusi perancang.
   * *Contoh*: "Kecepatan maksimum tidak boleh melebihi $300\text{ km/jam}$" atau "Perangkat lunak harus dikembangkan dalam bahasa Ada."

**Rumusan Utuh (*Well-Formed Statement*)**:
> *"Sistem ini harus memindahkan penumpang antara lokasi A dan lokasi B pada kecepatan jelajah optimal $200\text{ km/jam}$ dengan batas kecepatan maksimum $300\text{ km/jam}$."*

### 2.5 Karakteristik & Kategorisasi Kebutuhan Sistem
Setiap kebutuhan individu harus memiliki properti:
* **Abstract**: Bebas dari detail implementasi internal.
* **Unambiguous**: Hanya memiliki satu interpretasi.
* **Traceable**: Memiliki keterlacakan ke dokumen sumber kebutuhan pelanggan.
* **Validatable**: Dapat dibuktikan bahwa sistem memenuhi kebutuhan tersebut.

**Atribut Kategorisasi Kebutuhan**:
* *Identification* (ID unik/penomoran), *Priority* (High/Medium/Low), *Criticality* (Tingkat krisis terhadap keberhasilan sistem), *Feasibility* (Kelayakan teknis/biaya), *Risk* (Resiko keuangan/keselamatan), *Source* (Asal/pembuat kebutuhan), *Type* (Input, Output, Performance, Reliability, Availability, Maintainability, Security, Safety, Ergonomic, Physical, Environment, Transportability, Documentation, Testing, Training, dll).

### 2.6 Jebakan Umum dalam SyRS (*SyRS Pitfalls*)
* **Design & Implementation**: Memasukkan keputusan desain/teknologis internal ke dalam dokumen spesifikasi.
* **Overspecification**: Menetapkan toleransi terlalu ketat pada komponen internal tingkat rendah.
* **Overconstrained**: Memasang batasan yang tidak perlu sehingga mematikan inovasi solusi.
* **Unbounded**: Menggunakan kata-kata relatif/kabur ("user friendly", "respon cepat", "termasuk tetapi tidak terbatas pada...", "dll.").
* **Assumptions**: Berpatokan pada asumsi yang tidak terdokumentasi.

### 2.7 Proses Pengembangan SyRS
Proses pengembangan SyRS terdiri dari 4 subproses iteratif:
1. **Identify Requirements**: Menggali kebutuhan menggunakan teknik seperti *Structured Workshops*, *Brainstorming*, *Interviews*, *Observation*, *Surveys/Questionnaires*, *Document Review*, *Market Analysis*, *Prototyping*, dan *Benchmarking*.
2. **Build Well-Formed Requirements**: Mengubah *raw requirements* menjadi kalimat terstruktur yang mengandung kapabilitas, kondisi, dan batasan.
3. **Organize Requirements**: Menyusun kebutuhan ke dalam hierarki atau jaringan hubungan ketergantungan (berdasarkan peristiwa, informasi/data, objek, atau fungsi).
4. **Present Requirements**: Menyajikan SyRS dalam format yang sesuai bagi audiens pelanggan (bahasa bisnis/narasi/ringkasan) dan audiens teknis (model formal/spesifikasi teknik).

### 2.8 Kerangka Standar Dokumen SyRS (Annex A Outline)
```text
1. Introduction
   1.1 System purpose
   1.2 System scope
   1.3 Definitions, acronyms, and abbreviations
   1.4 References
   1.5 System overview
2. General system description
   2.1 System context
   2.2 System modes and states
   2.3 Major system capabilities
   2.4 Major system conditions
   2.5 Major system constraints
   2.6 User characteristics
   2.7 Assumptions and dependencies
   2.8 Operational scenarios
3. System capabilities, conditions, and constraints
   3.1 Physical (Construction, Durability, Adaptability, Environmental conditions)
   3.2 System performance characteristics
   3.3 System security
   3.4 Information management
   3.5 System operations (Human factors, Maintainability, Reliability)
   3.6 Policy and regulation
   3.7 System life cycle sustainment
4. System interfaces
```

---

## 3. IEEE Std 830-1998: Software Requirements Specification (SRS)

### 3.1 Definisi & Manfaat SRS
* **Definisi SRS**: Spesifikasi terperinci mengenai produk perangkat lunak tertentu yang menjalankan fungsi spesifik dalam lingkungan tertentu.
* **Manfaat Utama SRS**:
  1. *Basis Kesepakatan*: Menjadi dasar kontrak antara pelanggan (*customer*) dan pemasok (*supplier*).
  2. *Mengurangi Pengerjaan Ulang*: Memaksa analisis mendalam sebelum tahap desain, mengurangi *redesign*, *recoding*, dan *retesting*.
  3. *Estimasi Biaya & Jadwal*: Menyediakan dasar realistis untuk penganggaran dan perencanaan proyek.
  4. *Baseline Verifikasi & Validasi*: Dasar utama penyusunan rencana pengujian (*software test plans*).
  5. *Memfasilitasi Transfer & Esktensi*: Memudahkan migrasi perangkat lunak ke mesin/lokasi baru serta pengembangan fitur masa depan.

### 3.2 Delapan Karakteristik SRS yang Baik (8 Characteristics of a Good SRS)
1. **Correct (Benar)**: Setiap kebutuhan yang tertulis adalah apa yang memang harus dipenuhi oleh perangkat lunak.
2. **Unambiguous (Tidak Ambigu)**: Setiap pernyataan hanya memiliki tepat **satu interpretasi**.
3. **Complete (Lengkap)**:
   * Mencakup seluruh fungsi, kinerja, batasan desain, atribut, dan antarmuka eksternal.
   * Mendefinisikan respons terhadap input yang valid maupun **invalid**.
   * Tidak mengandung istilah "To Be Determined" (TBD) tanpa penjelasan kondisi penuntasan, penanggung jawab, dan batas waktu.
4. **Consistent (Konsisten)**: Tidak ada pertentangan internal (*no internal conflict*) baik secara deskripsi objek, logika/waktu, maupun istilah.
5. **Ranked for Importance and/or Stability**:
   * *Degree of Stability*: Menandai tingkat kemungkinan perubahan kebutuhan.
   * *Degree of Necessity*: Mengategorikan kebutuhan menjadi **Essential** (wajib), **Conditional** (penunjang), dan **Optional** (pilihan).
6. **Verifiable (Dapat Diverifikasi)**: Terdapat proses konkret dan ekonomis bagi manusia/mesin untuk memeriksa bahwa perangkat lunak memenuhi kebutuhan tersebut. (Menghindari kata "bagus", "efisien", "biasanya").
7. **Modifiable (Dapat Diubah)**: Struktur tidak redundan, memiliki daftar isi, indeks, serta referensi silang (*cross-referencing*).
8. **Traceable (Dapat Dilacak)**:
   * *Backward Traceability*: Setiap kebutuhan merujuk ke sumbernya di dokumen sebelumnya (misal: SyRS).
   * *Forward Traceability*: Setiap kebutuhan memiliki ID unik yang diacu dalam dokumen desain, kode, dan skrip pengujian.

### 3.3 Pemisahan Tegas Kebutuhan vs Desain vs Proyek
Dokumen SRS yang profesional **harus menghindari** hal-hal berikut:
* **Jangan Memasukkan Detail Desain**: Menghindari pembagian modul perangkat lunak, alokasi fungsi ke modul, deskripsi aliran kontrol antarmodul, atau pemilihan struktur data internal (kecuali batasan keamanan/keselamatan khusus).
* **Jangan Memasukkan Kebutuhan Proyek (*Project Requirements*)**: Biaya proyek (*cost*), jadwal penyerahan (*schedules*), metode pengembangan (*software development methods*), dan prosedur penerimaan (*acceptance procedures*) harus ditempatkan di dokumen **Software Project Management Plan (SPMP)**, **Software Quality Assurance Plan (SQAP)**, atau **Statement of Work (SOW)**.

### 3.4 Peran Prototipe dalam SRS
Prototipe sangat berguna dalam tahap pengumpulan kebutuhan karena:
* Memberikan umpan balik cepat dari pelanggan yang lebih suka berinteraksi dengan model visual dibanding membaca teks.
* Menampilkan perilaku sistem yang tidak terduga, membantu menyelesaikan ketidakjelasan SRS lebih cepat.
* Mengurangi tingkat perubahan SRS selama proses SDLC berlangsung.

### 3.5 Kerangka Standar SRS (Clause 5 Outline)
```text
1. Introduction
   1.1 Purpose
   1.2 Scope
   1.3 Definitions, acronyms, and abbreviations
   1.4 References
   1.5 Overview
2. Overall description
   2.1 Product perspective (System, User, Hardware, Software, Communications interfaces, Memory, Operations, Site adaptation)
   2.2 Product functions (Ringkasan fungsi utama)
   2.3 User characteristics
   2.4 Constraints
   2.5 Assumptions and dependencies
   2.6 Apportioning of requirements (Kebutuhan yang ditunda ke versi depan)
3. Specific requirements (Penjelasan rinci hingga tingkat perancang dan penguji)
   3.1 External interfaces
   3.2 Functions
   3.3 Performance requirements
   3.4 Logical database requirements
   3.5 Design constraints
   3.6 Software system attributes (Reliability, Availability, Security, Maintainability, Portability)
```

### 3.6 Delapan Skema Organisasi Bagian 3 SRS (Annex A)
Sesuai jenis sistem yang dibangun, Bagian 3 (Specific Requirements) dapat diorganisasikan menggunakan salah satu dari 8 templat berikut:
1. **System Mode**: Cocok jika fungsi sistem berubah sesuai mode operasional (misal: *Training, Normal, Emergency*).
2. **User Class**: Cocok jika fungsi bervariasi sesuai hak akses pengguna (misal: *Passenger, Maintenance, Operator*).
3. **Objects / Classes**: Didasarkan pada entitas dunia nyata, atribut, dan layanan (*services/methods*).
4. **Feature**: Berdasarkan layanan eksternal yang diinginkan (*stimulus-response pairs*).
5. **Stimulus**: Berdasarkan pemicu eksternal yang diterima sistem (misal: *Loss of power, Sudden change*).
6. **Response**: Berdasarkan luaran/hasil yang dihasilkan sistem (misal: *Generating paychecks, Employee report*).
7. **Functional Hierarchy**: Berdasarkan alur data dan hierarki fungsi (*Data Flow Diagrams & Data Dictionary*).
8. **Multiple / Hybrid Organizations**: Kombinasi skema (misal: *User Class* digabung dengan *Feature*).

---

## 4. Panduan Praktis Integrasi Life Cycle & Kepatuhan Standar (IEEE/EIA 12207.1)

### 4.1 Alokasi & Alur Keterlakan (SyRS ke SRS)
1. **Fase Konsepsi Sistem**: Analis bersama pelanggan menyusun SyRS (IEEE 1233) untuk menetapkan batasan total sistem.
2. **Fase Alokasi Kebutuhan**: Kebutuhan sistem di dalam SyRS dialokasikan ke elemen *Hardware*, *Software*, dan *Manual Operations*.
3. **Fase Derivasi SRS**: Kebutuhan yang dialokasikan ke elemen perangkat lunak diturunkan dan diperjelas secara rinci ke dalam SRS (IEEE 830).
4. **Matriks Keterlakan (*Traceability Matrix*)**:

```text
[Kebutuhan Pelanggan / ConOps] 
          │
          ▼
[SyRS (IEEE 1233) - System Level] ──(Allocation)──► [Hardware Spec / Operational Manual]
          │
          ▼ (Derived & Expanded)
[SRS (IEEE 830) - Software Level]
          │
          ├───────────────────────────┐
          ▼                           ▼
[Software Architecture & Design]   [Software Test Plans & Cases]
```

### 4.2 Strategi Verifikasi & Validasi (V&V)
* **Verifikasi SyRS**: Memastikan bahwa SyRS secara akurat mencerminkan kebutuhan pelanggan dan bebas dari klausa yang tidak dapat diuji.
* **Verifikasi SRS**: Memastikan bahwa SRS konsisten dengan SyRS (*parent document*) dan tidak melanggar batasan sistem.
* **Validasi Sistem**: Menguji produk akhir terhadap dokumen SyRS sebagai dasar penerimaan (*acceptance*) oleh pelanggan.

### 4.3 Kepatuhan Terhadap IEEE/EIA 12207.1-1997 (*Life Cycle Data*)
Kedua standar menyediakan peta korelasional (*Annex C pada IEEE 1233* dan *Annex B pada IEEE 830*) agar dokumen yang dihasilkan memenuhi standar data siklus hidup internasional ISO/IEC 12207 / IEEE/EIA 12207.1.

Aturan tambahan agar patuh penuh terhadap IEEE/EIA 12207.1:
* Melampirkan **Tanggal Terbit & Status Dokumen** (*Date of Issue & Status*).
* Mengidentifikasi **Organisasi Penerbit** (*Issuing Organization*) & **Otoritas Pengesah** (*Approval Authority*).
* Menyediakan **Riwayat Perubahan** (*Change History / Audit Trail*).
* Menjelaskan **Kriteria Kualifikasi & Pengujian** (*Qualification Requirements*).

---

## 5. Kesimpulan & Rekomendasi Praktis untuk Tim Pengembang

1. **Gunakan IEEE 1233 (SyRS)** saat proyek melibatkan interaksi kompleks antara *hardware*, perangkat lunak, dan prosedur operasional manusia. Ini mencegah tim langsung melompat ke koding sebelum memahami konteks eksternal sistem.
2. **Gunakan IEEE 830 (SRS)** saat mendefinisikan spesifikasi perangkat lunak yang akan dibangun oleh tim *developer*. SRS menjadi fondasi kontrak teknis dan rencana pengujian.
3. **Jaga Kemurnian Dokumen**:
   * Jangan masukkan keputusan arsitektur internal ke dalam spesifikasi kebutuhan.
   * Jangan masukkan klausa kontrak/jadwal/biaya ke dalam SRS/SyRS.
4. **Terapkan Penomoran ID Unik**: Setiap butir kebutuhan (*requirement item*) wajib memiliki kode identifikasi (misal: `SYRS-SYS-01`, `SRS-FNC-001`) demi memfasilitasi keterlakan ganda (*bidirectional traceability*).
