# KNOWLEDGE BASE: SOFTWARE USER DOCUMENTATION
**Berdasarkan Standar IEEE Std 1063-2001 (*IEEE Standard for Software User Documentation*)**
*Diselaraskan dengan IEEE/EIA 12207.1-1997 (Subklausa 5.1 & 6.30)*

---

## 1. IKHTISAR & RUANG LINGKUP (OVERVIEW & SCOPE)

### 1.1 Deskripsi Standar
**IEEE Std 1063-2001** menetapkan persyaratan minimum untuk **struktur, isi informasi, dan format** dari dokumentasi pengguna perangkat lunak (*software user documentation*), baik dalam media cetak (*printed*) maupun elektronik (*online help, electronic user manual, reference documentation*). Standar ini merupakan revisi menyeluruh dari IEEE Std 1063-1987 untuk mengakomodasi perkembangan dokumentasi elektronik dan bantuan daring (*online help*).

### 1.2 Ruang Lingkup Sistem & Batasan (Scope & Limits)
* **Berlaku Untuk**: Manual pengguna cetak (*printed user manuals*), bantuan daring (*online help*), dan dokumentasi referensi pengguna (*user reference documentation*) yang digunakan di lingkungan kerja oleh pengguna sistem yang mengandung perangkat lunak.
* **Dapat Diaplikasikan Pada**: Dokumentasi untuk *end-user*, serta dapat disesuaikan untuk *computer operators* dan *system administrators*.
* **Tidak Berlaku Untuk**: Materi pelatihan formal (*specialized course materials intended primarily for formal training programs*).
* **Netralitas Media & Metodologi**: Standar ini tidak membatasi maupun mengharuskan penggunaan media cetak atau elektronik tertentu, serta tidak membatasi alat pengembang dokumentasi (*authoring tools*) atau metodologi penulisan tertentu.

### 1.3 Penggunaan & Kepatuhan (Candidate Uses & Conformance Wording)
Standar ini mendefinisikan tingkat kepatuhan melalui terminologi kata kerja berikut:
* **Shall (Wajib)**: Menunjukkan persyaratan mutlak yang wajib dipenuhi untuk mengklaim kesesuaian (*conformance*) dengan IEEE Std 1063-2001.
* **Should (Direkomendasikan)**: Menunjukkan pendekatan yang sangat disarankan tetapi tidak wajib untuk mengklaim kesesuaian.
* **May (Diizinkan)**: Menunjukkan pendekatan yang diperbolehkan dalam batas-batas standar.

### 1.4 Penyesuaian Standar (Tailoring)
Standar ini dapat disesuaikan (*tailored*) dalam kontrak antara pembeli (*acquirer*) dan pengembang/pemasok (*supplier*) untuk menentukan persyaratan spesifik yang relevan dan efisien secara biaya. Keputusan penyesuaian harus didokumentasikan secara eksplisit dalam kontrak kerja.

### 1.5 Hubungan dengan IEEE/EIA 12207.1-1997
Dokumentasi pengguna yang memenuhi IEEE Std 1063-2001 secara otomatis memenuhi persyaratan deskripsi dokumentasi pengguna yang dipersyaratkan oleh **IEEE/EIA 12207.1-1997** (khususnya Subklausa 5.1 dan 6.30 mengenai data siklus hidup dokumentasi pengguna).

---

## 2. DEFINISI FORMAL & TERMINOLOGI

1. **Action**: Elemen dari suatu langkah (*step*) yang dilakukan pengguna untuk menyelesaikan suatu prosedur.
2. **Caution (Peringatan Ringan/Waspada)**: Anjuran/pemberitahuan dalam dokumentasi bahwa melakukan tindakan tertentu dapat menyebabkan konsekuensi yang tidak diinginkan atau tidak terdefinisi, seperti kehilangan data atau gangguan peralatan (tanpa bahaya cedera fisik).
3. **Critical Information**: Informasi mengenai penggunaan perangkat lunak secara aman (*safety*), keamanan informasi (*security*), atau kerahasiaan/privasi data (*privacy*) yang dibuat atau disimpan oleh perangkat lunak.
4. **Document Set**: Koleksi dokumentasi yang dipisahkan menjadi volume atau produk terpisah untuk kemudahan distribusi atau penggunaan.
5. **Illustration (Ilustrasi)**: Elemen grafis yang dipisahkan dari badan teks utama dan biasanya dirujuk di dalam teks utama (termasuk tabel, gambar, *exhibit*, *screen capture*, diagram alir, diagram, gambar teknik, dan ikon).
6. **Instructional Mode (Mode Instruksional)**: Mode penggunaan dokumentasi yang bertujuan untuk mengajarkan penggunaan perangkat lunak dalam melaksanakan tugas-tugas tertentu (berorientasi tugas atau konsep).
7. **Note (Catatan)**: Petunjuk berguna atau informasi tambahan yang membantu pengguna dengan menekankan atau melengkapi poin-poin penting dalam teks utama.
8. **Procedure (Prosedur)**: Urutan langkah-langkah teratur yang diikuti pengguna untuk menyelesaikan satu atau lebih tugas.
9. **Reference Mode (Mode Referensi)**: Mode penggunaan dokumentasi yang bertujuan menyediakan akses cepat ke informasi spesifik bagi pengguna yang secara umum sudah familiar dengan fungsi-fungsi perangkat lunak.
10. **Software Product**: Satu atau lebih program komputer beserta item non-elektronik/non-mekanis penyerta (seperti dokumentasi dan lembar kerja) yang dikirimkan di bawah satu nama produk.
11. **Software User Documentation**: Badan materi berbasis elektronik atau cetak yang menyediakan informasi bagi pengguna perangkat lunak.
12. **Step (Langkah)**: Satu elemen dari prosedur yang berisi satu atau lebih tindakan (*action*).
13. **Style**: Set konvensi editorial yang mencakup tata bahasa, terminologi, tanda baca, kapitalisasi, dan tata letak dokumen.
14. **Tutorial**: Prosedur instruksional di mana pengguna melatih fungsi-fungsi perangkat lunak menggunakan sampel data yang disediakan.
15. **Usage Mode (Mode Penggunaan)**: Cara utama dokumentasi dirancang untuk digunakan (terdiri dari *instructional mode* dan *reference mode*).
16. **User (Pengguna)**: Orang yang menggunakan perangkat lunak untuk melakukan suatu tugas.
17. **Warning (Peringatan Bahaya)**: Anjuran/pemberitahuan bahwa melakukan tindakan tertentu dapat menyebabkan konsekuensi serius atau berbahaya (*dangerous/severe consequences*).

---

## 3. STRUKTUR DOKUMENTASI PENGGUNA (DOCUMENT STRUCTURE)

### 3.1 Pengorganisasian Umum
Dokumentasi dapat distrukturkan menjadi dokumen tunggal atau *document set*.
* **Struktur Berdasarkan Audiens**: Jika *document set* melayani audiens dengan kebutuhan yang sangat berbeda, dokumentasi **wajib (shall)** menggunakan salah satu struktur berikut:
  1. Bagian-bagian terpisah dalam dokumen yang didedikasikan untuk audiens tertentu (di mana audiens dan kebutuhannya diidentifikasi secara eksplisit dalam Pendahuluan).
  2. Dokumen atau *document set* terpisah untuk setiap kelompok audiens spesifik.

### 3.2 Tingkat Sub-Divisi & Hirarki
* **Dokumen Cetak**: **Wajib (shall)** memiliki tidak lebih dari **3 tingkat subdivisi** di bawah bab (*chapter*). Contoh: Bab `1.2.3.4` adalah tingkat subdivisi terdalam yang diizinkan.
* **Dokumen Elektronik**: **Wajib (shall)** distrukturkan sehingga informasi dapat diakses dalam tidak lebih dari **3 lompatan (*jumps/links*)** dari halaman awal suatu topik (tidak menghitung tindakan membuka dokumen awal).

### 3.3 Pemisahan Mode Penggunaan (Usage Modes)
Struktur dokumentasi harus mendukung mode penggunaannya:
* Jika dokumen berisi materi instruksional dan referensi sekaligus, keduanya **wajib (shall)** dipisahkan secara jelas ke dalam bab/topik terpisah, atau dibedakan melalui format visual.
* **Task-Oriented Instructional Mode**: Berisi prosedur yang distrukturkan berdasarkan tugas pengguna, diurutkan dari tugas yang sederhana/umum ke tugas yang kompleks/jarang digunakan.
* **Reference Mode**: Diurutkan untuk memfasilitasi akses acak (*random access*), seperti daftar perintah atau pesan kesalahan yang disusun secara alfabetis.

### 3.4 Matriks Komponen Dokumentasi (Tabel 1 IEEE Std 1063-2001)

| Komponen Dokumentasi | Subklausa Acuan | Status Kebutuhan (*Required?*) |
| :--- | :--- | :--- |
| **Identification Data** (Package label / Title page) | 4.3 | **Wajib (Yes)** |
| **Table of Contents** (Daftar Isi) | 5.7.1 | **Wajib (Yes)** pada dokumen > 8 halaman |
| **List of Illustrations** (Daftar Ilustrasi) | 5.7.2 | Opsional |
| **Introduction** (Pendahuluan) | 3.2 | **Wajib (Yes)** |
| **Information for Use of Documentation** | 4.4 | **Wajib (Yes)** |
| **Concept of Operations** (Konsep Operasi) | 4.5 | **Wajib (Yes)** |
| **Procedures** (Prosedur Instruksional) | 4.6, 4.7 | **Wajib (Yes)** untuk *Instructional Mode* |
| **Information on Software Commands** | 4.8 | **Wajib (Yes)** untuk *Reference Mode* |
| **Error Messages and Problem Resolution** | 4.9 | **Wajib (Yes)** |
| **Glossary** (Glosarium) | 4.10 | **Wajib (Yes)** jika terdapat istilah tidak umum |
| **Related Information Sources** | 4.11 | Opsional |
| **Navigational Features** | 5.8 | **Wajib (Yes)** |
| **Index** (Indeks) | 5.7.3 | **Wajib (Yes)** pada dokumen > 40 halaman/topik |
| **Search Capability** (Fitur Pencarian) | 5.7.4 | **Wajib (Yes)** pada dokumen elektronik |

### 3.5 Penempatan Informasi Kritis (Placement of Critical Information)
* Peringatan/Waspada umum (*general warnings/cautions*) yang berlaku untuk seluruh penggunaan perangkat lunak **wajib** ditempatkan pada komponen awal (*initial components*).
* Peringatan/Waspada spesifik **wajib** muncul pada halaman/layar yang sama dan **sebelum** prosedur atau langkah yang membutuhkan kehati-hatian tersebut.

---

## 4. ISI INFORMASI (INFORMATION CONTENT)

### 4.1 Kelengkapan & Akurasi (Completeness & Accuracy)
* **Kelengkapan**: Dokumentasi **wajib (shall)** menyediakan informasi instruksional dan referensi yang lengkap untuk seluruh fungsi perangkat lunak kritis (*critical functions*). Dokumentasi instruksional harus memungkinkan pengguna paling tidak berpengalaman untuk menyelesaikan tugas.
* **Akurasi**: Dokumentasi **wajib (shall)** mencerminkan secara akurat fungsi dan hasil dari versi perangkat lunak yang berlaku. Jika terjadi pembaruan/fitur baru, pembaruan dokumentasi **wajib** disediakan melalui manual baru, file *read-me*, lembar erata, atau unduhan daring.

### 4.2 Data Identifikasi (Identification Data - Subklausa 4.3)
Dokumentasi **wajib (shall)** memuat data identifikasi unik pada label kemasan dan halaman judul (*title page*), mencakup:
1. Judul Dokumen (*Documentation Title*)
2. Versi Dokumen & Tanggal Publikasi (*Document Version & Date Published*)
3. Nama Produk Perangkat Lunak & Versi (*Software Product & Version*)
4. Organisasi Penerbit (*Issuing Organization*)
5. Pernyataan Hak Cipta, Merek Dagang, Batasan Penggunaan, dan Informasi Kontak DukunganTeknis.

### 4.3 Informasi Penggunaan Dokumentasi (Subklausa 4.4)
Dokumentasi **wajib** memuat panduan cara menggunakan dokumentasi (*help on help*), penjelasan konvensi dan notasi, serta peta jalan (*road map*) jika *document set* terdiri dari banyak volume.

### 4.4 Konsep Operasi (Concept of Operations - Subklausa 4.5)
Dokumentasi **wajib** menjelaskan latar belakang konseptual penggunaan perangkat lunak, seperti gambaran umum alur kerja (*workflow*), teori operasi, rasionalitas bisnis, atau algoritma pendukung.

### 4.5 Informasi Penggunaan Umum (General Use - Subklausa 4.6)
Dokumentasi mode instruksional **wajib** mencakup instruksi untuk aktivitas rutin umum:
* Instalasi dan de-instalasi perangkat lunak oleh pengguna.
* Orientasi elemen antarmuka pengguna (GUI).
* Prosedur *log-on* / *sign-off* dan navigasi dasar.
* Operasi data dasar: *Enter, Save, Read, Print, Update, Delete* (CRUD).
* Metode pembatalan (*cancel*), penghentian sementara (*interrupt*), dan pengulangan kembali (*restart*).

### 4.6 Struktur Prosedur & Tutorial (Subklausa 4.7)
Instruksi dalam mode instruksional **wajib** memuat 3 struktur utama:
1. **Preliminary Information**: Ringkasan tujuan, aktivitas pra-syarat, daftar materi/data/kata sandi yang dibutuhkan, serta *warning/caution/note* umum.
2. **Instructional Steps**:
   * **Wajib** menggunakan kalimat perintah (*imperative mood*), contoh: *"Klik tombol Simpan"*.
   * **Wajib** menayangkan hasil yang diharapkan atau respon sistem (*expected result*).
   * **Wajib** mencantumkan rentang data yang valid, panjang maksimum, format, dan unit pengukuran.
   * **Wajib** ditempatkan secara berurutan (*order of performance*).
3. **Completion Information**: Indikasi eksplisit langkah terakhir, cara memverifikasi keberhasilan prosedur, dan cara keluar dari prosedur.

### 4.7 Informasi Perintah Perangkat Lunak (Commands - Subklausa 4.8)
Untuk *Reference Mode*, dokumentasi **wajib** memuat daftar lengkap perintah, parameter wajib/opsional, nilai *default*, sintaksis perintah, contoh penggunaan, serta cara menghentikan/membatalkan perintah.

### 4.8 Informasi Pesan Kesalahan & Penanganan Masalah (Subklausa 4.9)
Dokumentasi mode referensi **wajib** mencantumkan setiap pesan kesalahan (*error message*) beserta:
* Identifikasi masalah (*problem description*)
* Penyebab utama (*probable cause*)
* Tindakan korektif pengguna (*corrective action*)
* Informasi kontak dukungan teknis (*technical support contact*).

### 4.9 Glosarium & Sumber Terkait (Subklausa 4.10 & 4.11)
* **Glosarium**: **Wajib** disediakan jika terdapat istilah yang tidak umum, akronim, atau singkatan khusus.
* **Sumber Terkait**: Menyediakan referensi ke spesifikasi kebutuhan (SRS/SyRS), rencana pengujian, atau dokumen lingkungan perangkat keras.

---

## 5. FORMAT DOKUMENTASI PENGGUNA (FORMAT REQUIREMENTS)

### 5.1 Konsistensi & Aksesibilitas (Subklausa 5.1 & 5.0)
* **Konsistensi**: Terminologi antarmuka, format visual, ikon, dan konvensi penekanan (*highlighting*) **wajib** konsisten di seluruh *document set*.
* **Aksesibilitas Lingkungan Kerja**: Dokumentasi elektronik dan cetak harus disesuaikan dengan lingkungan kerja pengguna, termasuk dukungan bagi pengguna dengan keterbatasan fisik (*accessibility support*).

### 5.2 Persyaratan Format Cetak Wajib (Printed Format Requirements - Subklausa 5.2)
Meskipun dokumentasi elektronik disediakan, informasi berikut **wajib (shall)** disediakan dalam bentuk **cetak**:
1. Persyaratan perangkat keras, sistem operasi, dan browser.
2. Instruksi instalasi dan penanganan masalah saat instalasi.
3. Instruksi cara memulai (*starting*) perangkat lunak.
4. Instruksi cara mengakses dokumentasi elektronik.
5. Informasi kontak dukungan teknis dan prosedur pemulihan darurat.

### 5.3 Kejelasan Teks & Keterbacaan (Legibility - Subklausa 5.3)
* **Huruf Kapital**: Teks menggunakan huruf kapital seluruhnya (*ALL CAPS*) **tidak boleh (shall not)** digunakan untuk teks berlanjut lebih dari **25 kata**.
* **Ukuran Font**: Ukuran font teks (termasuk teks pada ilustrasi) **wajib** tidak boleh lebih kecil dari **3 mm (sekitar 7.5 pt)**.
* **Aksesibilitas Warna**: Informasi tidak boleh disampaikan **hanya** bergantung pada warna (misalnya membedakan merah dan hijau saja). Harus selalu dilengkapi dengan *text cues* atau simbol grafis.

### 5.4 Format Peringatan, Waspada, dan Catatan (Subklausa 5.4)
Format peringatan bahaya (*Warning*), waspada (*Caution*), dan catatan (*Note*) **wajib** ditampilkan secara konsisten dan memuat komponen lengkap berikut:
1. **Flag Word**: Kata bendera (`WARNING`, `CAUTION`, atau `NOTE`). Kata `NOTE` tidak boleh digunakan untuk indikasi bahaya.
2. **Graphic Symbol**: Simbol grafis khusus (misalnya tanda seru atau petir di dalam segitiga).
3. **Brief Description of Hazard**: Penjelasan singkat bahaya.
4. **Instructional Text on Avoiding Hazard**: Instruksi cara mengindari bahaya.
5. **Consequences**: Konsekuensi jika bahaya terjadi.
6. **Remedies**: Tindakan perbaikan jika konsekuensi merugikan terjadi.

### 5.5 Representasi Elemen UI & Perintah (Subklausa 5.6)
* Elemen GUI (tombol, ikon, kursor) **wajib** dibedakan dari teks biasa menggunakan format tipografi/grafis konsisten.
* Sintaks Perintah: Dokumentasi **wajib** membedakan secara tegas antara **literal** (harus diketik persis seperti yang ditunjukkan) dan **variabel** (harus diisi pengguna). Tanda petik tidak boleh digunakan kecuali diinput secara literal.

### 5.6 Fitur Akses Informasi (Accessing Information - Subklausa 5.7)
* **Daftar Isi (TOC)**: **Wajib** untuk dokumen > 8 halaman.
* **Daftar Ilustrasi**: Direkomendasikan jika dokumen memuat > 5 ilustrasi bernomor.
* **Indeks**: **Wajib** untuk dokumen cetak > 40 halaman atau dokumen elektronik > 40 topik.
* **Fitur Pencarian (Search)**: **Wajib** untuk dokumen elektronik (mencakup pencarian kata kunci, teks utuh, atau logika Boolean).

### 5.7 Navigasi Dokumen Elektronik & Cetak (Subklausa 5.8)
* Navigasi **wajib** menyediakan indikasi posisi pengguna dan opsi perpindahan posisi: `Back`, `Next`, `Previous`, `Table of Contents`, dan `Index`.
* Link/Jumps **wajib** bersifat **dua arah (*bi-directional*)** antar topik terkait dan memberikan indikasi jelas tujuan link (misal: gunakan *"Tips Penanganan Masalah Lanjutan"* alih-alih *"Klik di sini"*).
* Bantuan daring (*online help*) **wajib** dapat diakses dari perangkat lunak saat input pengguna dimungkinkan (misal via *help menu*, tombol bantuan pada *dialog box*, atau *tool tips*).

### 5.8 Format Ilustrasi (Subklausa 5.9)
* Ilustrasi **harus** ditempatkan berdampingan dengan referensi teks pertamanya.
* Tabel panjang yang terbentang di beberapa halaman **wajib** mengulang judul tabel dan header kolom di setiap halaman baru, dilengkapi dengan nomor lembar (contoh: *"Tabel 1: Spesifikasi Sistem (Lembar 2 dari 4)"*).

---

## 6. PANDUAN PENGINDEKSAN (ANNEX B - INDEXING GUIDANCE)

### 6.1 Aturan Penulisan Indeks
1. **Kepadatan Indeks**: Dokumentasi yang diindeks secara baik memiliki **2 hingga 5 entri indeks per topik**.
2. **Cakupan Indeks**: Wajib mengindeks teks utama, kata pengantar, lampiran, *warning*, *caution*, *note*, serta elemen multimedia/grafis pada dokumen elektronik.
3. **Kata Kunci Utama**: Gunakan istilah deskriptif dengan kata utama di depan.
   * *Contoh Salah*: `Menggunakan File Manager`
   * *Contoh Benar*: `File Manager, menggunakan`
4. **Double-Posting**: Masukkan istilah dalam dua bentuk entri berbalik (contoh: `Saving files` dan `Files, saving`).
5. **Global Index**: Untuk *document set* multi-volume, sediakan *Global Index* yang menggabungkan seluruh indeks volume dengan mencantumkan singkatan judul dokumen acuan.

---

## 7. CHECKLIST KEPATUHAN STANDAR IEEE STD 1063-2001

| No | Item Evaluasi Kepatuhan | Kriteria Kesesuaian (*Conformance Criteria*) | Status (Pass/Fail/NA) |
| :---: | :--- | :--- | :---: |
| 1 | **Identification Data** | Memuat judul, versi dokumen, versi software, penerbit, dan hak cipta secara konsisten. | [ ] |
| 2 | **Printed Requirements** | Menyediakan informasi instalasi, peryaratan sistem, dan cara memulai secara cetak. | [ ] |
| 3 | **Hierarchy Limit** | Maksimal 3 tingkat subdivisi (cetak) atau 3 lompatan link (elektronik). | [ ] |
| 4 | **Initial Warnings** | Peringatan bahaya umum ditempatkan di komponen awal dokumen. | [ ] |
| 5 | **Step Imperative Mood** | Langkah instruksional menggunakan kalimat perintah dan mencantumkan hasil yang diharapkan. | [ ] |
| 6 | **Warning Format** | Memuat Flag Word, Symbol, Hazard Description, Avoidance, Consequences, dan Remedies. | [ ] |
| 7 | **ALL CAPS Limit** | Teks berlanjut dalam huruf kapital seluruhnya tidak melebihi 25 kata. | [ ] |
| 8 | **Font Size Limit** | Ukuran font teks dan ilustrasi minimal 3 mm (~7.5 pt). | [ ] |
| 9 | **Color Independence** | Tidak menyampaikan arti hanya berdasarkan perbedaan warna semata. | [ ] |
| 10 | **TOC & Index Limits** | TOC wajib jika > 8 hal; Indeks/Search wajib jika > 40 hal/topik. | [ ] |
| 11 | **Error Messages** | Mencantumkan pesan kesalahan, penyebab utama, dan tindakan pemulihan pengguna. | [ ] |
| 12 | **Bi-directional Links** | Link antar topik elektronik bersifat dua arah dan informatif (bukan "klik di sini"). | [ ] |
