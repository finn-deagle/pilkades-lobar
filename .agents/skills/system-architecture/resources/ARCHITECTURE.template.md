# System Architecture Document (SAD)

**Proyek:** [Nama Proyek / Sistem]  
**Versi Dokumen:** 1.0.0-DRAFT  
**Status:** DRAFT / Menunggu Review  
**Standar Arsitektur:** ISO/IEC/IEEE 42010 & C4 Model  
**Referensi Kebutuhan:** [REQUIREMENTS.md](../01-planning/REQUIREMENTS.md)  
**Terakhir Diperbarui:** [YYYY-MM-DD]

---

## 1. PENDAHULUAN & TUJUAN ARSITEKTUR

### 1.1 Ringkasan Eksekutif Arsitektur
[Berikan gambaran umum mengenai arsitektur sistem yang dirancang untuk memenuhi sasaran bisnis dan teknis.]

### 1.2 Sasaran Kualitas Utama (Quality Attributes / Non-Functional Drivers)
- **Kinerja:** [Target waktu respon dan efisiensi resource].
- **Skalabilitas:** [Strategi menangani pertumbuhan data dan trafik].
- **Keamanan:** [Proteksi integritas data dan hak akses].
- **Maintainability:** [Pemisahan lapisan logika dan kemudahan pengujian].

---

## 2. C4 MODEL ARSITEKTUR SISTEM

### 2.1 C4 Level 1: System Context Diagram
[Menampilkan aktor pengguna dan sistem eksternal yang berinteraksi langsung dengan sistem.]

```mermaid
flowchart TD
    User["[Aktor Pengguna Utama]"] -->|Mengakses via Browser/App| App["[Sistem Utama yang Dibangun]"]
    App -->|Menggunakan layanan| ExtSys["[Sistem Eksternal / API Pihak Ketiga]"]
    App -->|Menyimpan data transaksi| DB[("Database")]
```

### 2.2 C4 Level 2: Container Diagram
[Menampilkan aplikasi atau layanan fisik yang membentuk sistem, teknologi yang dipakai, dan protokol komunikasi.]

```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer"]
        WebClient["Web Application / Frontend\n[Teknologi Frontend]"]
    end

    subgraph ServiceLayer["Application / Backend Layer"]
        API["Backend API Service\n[Teknologi Backend]"]
    end

    subgraph DataLayer["Storage Layer"]
        MainDB[("Primary Database\n[Teknologi Database]")]
        Cache[("Cache / Memory Store\n[Jika Digunakan]")]
    end

    WebClient -->|HTTPS / REST API / JSON| API
    API -->|TCP / Query Protocol| MainDB
    API -->|Key-Value Protocol| Cache
```

### 2.3 C4 Level 3: Component Diagram (Modular Architecture)
[Menampilkan modul-modul internal di dalam kontainer utama dan pemetaan perannya.]

```mermaid
flowchart LR
    Controller["Controller / Route Handlers\n[Menerima HTTP Request]"]
    Service["Service / Business Logic\n[Eksekusi Aturan Bisnis]"]
    Repo["Repository / Data Access\n[Abstraksi Akses Data]"]

    Controller --> Service
    Service --> Repo
```

---

## 3. TECH STACK & ARCHITECTURAL DECISION RECORDS (ADR)

### 3.1 Ringkasan Pilihan Teknologi
| Komponen | Teknologi Terpilih | Versi / Lingkungan | Alasan Utama Pemilihan |
|---|---|---|---|
| **Frontend** | [Pilihan Framework/Lib] | [Versi] | [Justifikasi teknis] |
| **Backend / API** | [Pilihan Runtime/Framework] | [Versi] | [Justifikasi teknis] |
| **Database** | [Pilihan Database Engine] | [Versi] | [Justifikasi teknis] |
| **Testing** | [Pilihan Test Runner / Lib] | [Versi] | [Justifikasi teknis] |

### 3.2 ADR-001: [Judul Keputusan Arsitektur, misal: Pemilihan Database / Framework]
- **Status:** Diusulkan / Disetujui
- **Konteks:** [Masalah yang dihadapi dan alternatif yang dipertimbangkan].
- **Keputusan:** [Teknologi atau pola yang dipilih].
- **Konsekuensi / Trade-offs:** [Kelebihan dan kekurangan yang diterima].

---

## 4. POLA STRUKTUR KODE & DIREKTORI (`src/`)

```text
src/
├── config/              # Konfigurasi environment dan sistem
├── modules/             # Pemisahan fitur berbasis domain/modul
│   └── [nama_fitur]/
│       ├── [fitur].controller.ts  # Penanganan rute dan HTTP request
│       ├── [fitur].service.ts     # Logika bisnis inti
│       ├── [fitur].repository.ts  # Query dan akses database
│       └── [fitur].dto.ts         # Data Transfer Object & validasi input
├── shared/              # Utilitas, middleware, dan komponen bersama
│   ├── middlewares/     # Auth, error handling, validasi
│   └── utils/           # Helper functions
└── index.ts             # Entry point aplikasi
```

---

## 5. TRACEABILITY MATRIX (KEBUTUHAN $\to$ KOMPONEN ARSITEKTUR)

| ID Kebutuhan SRS | Modul / Komponen Terkait | Penanggung Jawab Layer |
|---|---|---|
| `SRS-FNC-001` | [Nama Komponen / Service 1] | Service & Repository |
| `SRS-NFR-001` | [Infrastruktur Cache / Optimasi DB] | Data Layer |

