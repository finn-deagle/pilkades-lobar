# Aturan Rekayasa Kebutuhan: Standar IEEE 1233 & IEEE 830

**Referensi Utama:** `KB/standards/knowledge-base-ieee-1233-830.md`  
**Status:** Wajib (Mandatory)  
**Tahap Terkait:** Stage 1 (Discovery & Requirements)

---

## 1. PEMBAGIAN TANGGUNG JAWAB DOKUMEN

1. **`docs/01-planning/SCOPE.md` (SyRS - IEEE Std 1233):**
   - Menetapkan perspektif sistem secara makro (*system-level*).
   - Memuat: *System Context*, *Capabilities*, *Conditions*, dan *Constraints* (batasan lingkungan fisik, hukum, operasional, dan teknologi).
2. **`docs/01-planning/REQUIREMENTS.md` (SRS - IEEE Std 830):**
   - Menetapkan spesifikasi produk perangkat lunak secara terperinci.
   - Mengikuti kerangka baku IEEE 830 Clause 5:
     - 1. Pendahuluan (Tujuan, Lingkup, Definisi, Referensi).
     - 2. Gambaran Umum (Perspektif produk, fungsi utama, profil pengguna, batasan, dependensi).
     - 3. Kebutuhan Khusus (Antarmuka eksternal, Kebutuhan fungsional, Kebutuhan non-fungsional, Atribut perangkat lunak).

---

## 2. ATURAN PENULISAN KEBUTUHAN (MANDATORY RULES)

1. **Bebas dari Detail Desain & Implementasi (*Design-Free*):**
   - DILARANG menuliskan struktur data internal, nama modul kode, kelas internal, atau algoritma spesifik ke dalam dokumen kebutuhan. Kebutuhan hanya menjelaskan **APA** yang dilakukan sistem, bukan **BAGAIMANA** sistem mengimplementasikannya.
2. **Penomoran ID Unik (*Traceability Baseline*):**
   - Setiap butir kebutuhan wajib memiliki ID unik:
     - `SRS-FNC-xxx` untuk Kebutuhan Fungsional (*Functional Requirements*).
     - `SRS-NFR-xxx` untuk Kebutuhan Non-Fungsional (*Non-Functional Requirements*).
     - `SRS-INT-xxx` untuk Kebutuhan Antarmuka Eksternal (*Interface Requirements*).
     - `SRS-SEC-xxx` untuk Kebutuhan Keamanan (*Security Requirements*).
3. **8 Karakteristik Mutu IEEE 830:**
   - **Correct:** Sesuai persis dengan kebutuhan Project Owner.
   - **Unambiguous:** Hanya memiliki satu interpretasi; hindari istilah kabur seperti *"user friendly"*, *"cepat"*, *"dll."*.
   - **Complete:** Mendefinisikan respons terhadap input valid dan **invalid**. Tidak ada TBD tanpa kriteria penyelesaian.
   - **Consistent:** Tidak bertentangan antar klausul.
   - **Ranked:** Klasifikasikan ke dalam *Essential (Wajib)*, *Conditional (Penunjang)*, atau *Optional (Pilihan)*.
   - **Verifiable:** Setiap kebutuhan memiliki *Acceptance Criteria* yang dapat diuji.
   - **Modifiable:** Terstruktur rapi dengan referensi silang.
   - **Traceable:** ID kebutuhan harus diacu di Stage 2 (Arsitektur), Stage 5 (Kode), dan Stage 6 (Test Plan).

