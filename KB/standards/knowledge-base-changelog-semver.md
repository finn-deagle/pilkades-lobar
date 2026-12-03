# Knowledge Base: Standar Changelog & Semantic Versioning (SemVer 2.0.0)
**Standar Resmi:** [Keep a Changelog v1.1.0](https://keepachangelog.com/) & [Semantic Versioning v2.0.0](https://semver.org/)  
**Tujuan:** Panduan baku penyusunan riwayat perubahan yang ramah manusia (*human-readable*), alur kompilasi otomatis dari riwayat Git Conventional Commits, dan prosedur rilis versi pada **Stage 7 (Finalization, Handover & Release)**.

---

## 1. FILOSOFI DASAR CHANGELOG

Changelog adalah dokumen yang disusun untuk **manusia (pengguna, klien, stakeholder, dan sesama developer)**, bukan untuk mesin.

### Perbedaan Mendasar Git Log vs Changelog:
| Aspek | Git Commit Log | Changelog (`CHANGELOG.md`) |
|---|---|---|
| **Audiens** | Pengembang internal & AI Coding Agent | Pengguna akhir, manajer produk, klien, & publik |
| **Fokus Bahasa** | Teknis & internal (*"refactor repository pattern"*) | Nilai bisnis & fungsional (*"Peningkatan kecepatan loading data tiket"*) |
| **Struktur** | Kronologis per baris kode (*granular*) | Dikelompokkan rapi per versi dan kategori perubahan |
| **Tujuan** | Jaring pengaman rollback & audit teknis | Transparansi evolusi produk & panduan upgrade |

---

## 2. ENAM KATEGORI PERUBAHAN BAKU (KEEP A CHANGELOG)

Setiap entri rilis versi wajib mengelompokkan perubahannya ke dalam salah satu dari 6 kategori resmi berikut:

```markdown
## [1.0.0] - 2026-11-20

### Added
- Fitur atau modul baru yang baru saja diperkenalkan.

### Changed
- Perubahan cara kerja atau peningkatan pada fitur yang sudah ada sebelumnya.

### Deprecated
- Fitur lama yang masih berfungsi tetapi direncanakan untuk dihapus pada rilis mendatang.

### Removed
- Fitur atau modul yang resmi dihapus/ditiadakan dari sistem pada versi ini.

### Fixed
- Perbaikan bug, malfungsi, atau penanganan error yang berhasil diselesaikan.

### Security
- Penambalan celah kerentanan, pengerasan aturan otorisasi/RLS, atau perlindungan data pribadi (UU PDP).
```

---

## 3. ATURAN SEMANTIC VERSIONING (SEMVER 2.0.0)

Format penomoran versi baku mengikuti struktur 3 angka:

$$\mathbf{MAJOR}.\mathbf{MINOR}.\mathbf{PATCH}$$

Contoh: `1.0.0`, `1.2.3`, `2.0.0`.

### Kapan Masing-Masing Angka Dinaikkan?
1. **MAJOR (X.0.0) — *Breaking Changes*:**
   - Dinaikkan jika terdapat perubahan arsitektur atau API yang **tidak kompatibel ke belakang** (*backwards-incompatible*).
   - Pengguna lama harus mengubah cara koding/penggunaan agar aplikasi tetap berjalan.
2. **MINOR (1.X.0) — *New Features*:**
   - Dinaikkan jika menambahkan **fitur/fungsionalitas baru yang kompatibel ke belakang** (*backwards-compatible*).
   - Fitur lama tetap berjalan tanpa ada kerusakan.
3. **PATCH (1.0.X) — *Bug Fixes & Security*:**
   - Dinaikkan jika hanya melakukan **perbaikan bug, optimasi performa, atau penambalan celah keamanan** yang kompatibel ke belakang tanpa menambah fitur baru.

---

## 4. PEMETAAN OTOMATIS: CONVENTIONAL COMMITS $\to$ CHANGELOG

Karena proyek mematuhi standar **Conventional Commits** (`KB/standards/knowledge-base-git-commit-standards.md`), Agent dapat mengonversi riwayat Git commit menjadi draf Changelog secara instan dengan aturan pemetaan:

| Awalan Git Commit | Masuk ke Kategori Changelog | Dampak ke SemVer |
|---|---|---|
| `feat(...)` | **`### Added`** | Memicu kenaikan **MINOR** (`v1.1.0`) |
| `fix(...)` | **`### Fixed`** | Memicu kenaikan **PATCH** (`v1.0.1`) |
| `sec(...)` | **`### Security`** | Memicu kenaikan **PATCH** (`v1.0.1`) |
| `perf(...)` atau `refactor(...)` | **`### Changed`** | Kenaikan **PATCH** atau tanpa bump |
| Terdapat `BREAKING CHANGE:` | **`### Changed` / `Removed`** | Memicu kenaikan **MAJOR** (`v2.0.0`) |
| `docs(...)`, `chore(...)`, `style(...)` | *Tidak dimasukkan ke changelog publik* (hanya untuk log teknis internal) | Tidak memicu kenaikan versi |

---

## 5. ALUR KERJA OPERASIONAL DUA FASE (SDLC WORKFLOW)

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   ALUR PENGELOLAAN CHANGELOG BERSIH                    │
├───────────────────────────────────┬────────────────────────────────────┤
│ FASE 1: PENGEMBANGAN (Stage 1-6)  │ FASE 2: RILIS RESMI (Stage 7)      │
│  - Dilarang membuat versi semu    │  - Eksekusi git log                │
│  - Fokus koding & atomic commit   │  - Kelompokkan ke Added/Fixed      │
│  - Penampung: ## [Unreleased]     │  - Terbitkan ## [vX.Y.Z] bertanggal│
└───────────────────────────────────┴────────────────────────────────────┘
```

### 5.1 Fase Pengembangan (Stage 1 s/d Stage 6)
- File `CHANGELOG.md` mempertahankan blok **`## [Unreleased]`** di bagian paling atas.
- **DILARANG** membuat penomoran versi baru prematur (`v1.1.0`, `v1.2.0`) sebelum rilis disetujui.
- Pengembang dan Agent cukup fokus membuat commit atomik di GitHub Desktop.

### 5.2 Fase Rilis Resmi (Stage 7: Finalization, Handover & Release)
Saat User menyetujui rilis di Stage 7, Agent menjalankan SOP rilis berikut:
1. **Analisis Riwayat Commit:**  
   Agent mengekstrak seluruh commit sejak rilis sebelumnya menggunakan perintah:
   ```bash
   git log --oneline
   ```
2. **Kalkulasi Kenaikan Versi:**  
   Agent memeriksa apakah ada `BREAKING CHANGE` (naik Major), ada `feat` (naik Minor), atau hanya `fix` (naik Patch).
3. **Penyusunan Entri Versi Baru di `CHANGELOG.md`:**  
   Mengubah isi `## [Unreleased]` menjadi judul rilis resmi bertanggal, misal:
   ```markdown
   ## [Unreleased]
   
   ## [1.0.0] - 2026-11-20
   ### Added
   ...
   ```
4. **Pengajuan Commit Rilis:**  
   Agent menyajikan draf commit siap salin untuk GitHub Desktop:
   ```markdown
   - Summary: chore(release): siapkan rilis versi v1.0.0
   - Description: merangkum seluruh fitur dan perbaikan ke CHANGELOG.md
   ```
5. **Pemberian Tag Rilis di GitHub:**  
   User dapat membuat Git Tag atau rilis resmi di GitHub Releases dengan menyalin isi rilis dari `CHANGELOG.md`.

---

## 6. PEMISAHAN CHANGELOG FRAMEWORK VS CHANGELOG PROYEK TURUNAN

Untuk menjaga kemurnian riwayat produk, tata kelola membedakan secara tegas:

1. **Changelog Repositori Master (`pakem-framework`):**  
   File `CHANGELOG.md` di root repositori ini mencatat versi dan pembaruan arsitektur **Pakem Framework** itu sendiri (misal: penambahan panduan database, Vercel, Supabase, aturan git commit).
2. **Changelog Proyek Aplikasi Baru (Derived Projects):**  
   Ketika repositori ini di-clone atau digunakan sebagai template untuk membangun aplikasi baru (misal: Sistem Helpdesk, E-Commerce):
   - Agent **wajib mereset** file `CHANGELOG.md` di root proyek baru menggunakan templat bersih:  
     `.agents/skills/operations-maintenance/resources/CHANGELOG.template.md`
   - Judul diubah menjadi `# Changelog - [Nama Proyek Baru]` dan riwayat lama milik Pakem Framework dihapus.
   - Dengan demikian, changelog aplikasi baru dimulai segar dari versi `1.0.0` proyek itu sendiri.

