# Panduan Sinkronisasi Upstream & Proteksi Dokumen Proyek (.gitattributes)

**Versi:** 1.0.0  
**Status:** Standar Resmi Tata Kelola Repositori  
**Referensi:** Git Documentation (Custom Merge Drivers & Git Attributes), Pakem Framework Governance

---

## 1. PENDAHULUAN & LATAR BELAKANG

Pakem Framework beroperasi sebagai **Master Blueprint Repository** (repositori hulu/upstream). Setiap proyek aplikasi yang dibangun menggunakan framework ini akan bertindak sebagai **Derived/Child Project** (repositori hilir).

Seiring berjalannya waktu, master framework akan terus berkembang (penambahan standar baru, penyempurnaan skill AI, mitigasi keamanan baru). Proyek turunan dapat mengambil pembaruan tersebut dengan melakukan:
```bash
git pull upstream main
# atau merge upstream/main melalui GitHub Desktop
```

### 1.1 Masalah Utama: Risiko Tertindihnya Dokumen Proyek
Saat melakukan merge dari upstream, Git akan membandingkan seluruh file. Terdapat file-file yang **WAJIB** mengikuti pembaruan upstream, namun ada file-file yang **HARUS TETAP DIPERTAHANKAN** sebagai identitas proyek lokal:

| Kategori Dokumen | Contoh File | Perilaku yang Diharapkan Saat Sync Upstream |
|---|---|---|
| **Master Standards & Skills** | `KB/`, `.agents/rules/`, `.agents/skills/` | **Wajib Update:** Mengambil versi terbaru dari upstream. |
| **Project State & Identity** | `PROJECT_STATE.md`, `CHANGELOG.md`, `README.md` | **Wajib Dilindungi:** Tetap mempertahankan isi proyek lokal, tidak boleh tertimpa data master framework! |

---

## 2. MEKANISME PROTEKSI DENGAN `.gitattributes` (`merge=ours`)

Solusi paling elegan dan otomatis untuk mencegah file identitas lokal tertindih atau mengalami merge conflict berulang adalah menggunakan atribut Git `merge=ours`.

### 2.1 Apa itu Atribut `merge=ours`?
Atribut `merge=ours` memberi instruksi kepada mesin Git:  
*"Jika terjadi merge atau pull dari cabang lain (termasuk upstream) pada file ini, selalu pertahankan versi lokal ('ours') secara otomatis tanpa menghasilkan conflict markers (`<<<<<<<`)."*

### 2.2 Konfigurasi File `.gitattributes`
File `.gitattributes` diletakkan di root repositori dengan konfigurasi:

```gitattributes
# ==============================================================================
# PROTEKSI DOKUMEN IDENTITAS & STATE PROYEK (PAKEM FRAMEWORK)
# Mencegah file lokal tertimpa saat melakukan sinkronisasi upstream
# ==============================================================================

PROJECT_STATE.md merge=ours
CHANGELOG.md merge=ours
README.md merge=ours
```

### 2.3 Mengaktifkan Driver `merge=ours` di Mesin Git Lokal
Agar Git mengenali strategi `merge=ours`, jalankan perintah konfigurasi lokal berikut **satu kali saja** di terminal proyek baru:

```bash
git config --local merge.ours.driver true
```

> **Catatan Teknis:** Konfigurasi ini hanya berlaku untuk repositori lokal tersebut (`--local`), aman dan tidak mengubah konfigurasi global Git Anda.

---

## 3. PROSEDUR OPERASIONAL SINKRONISASI UPSTREAM

### 3.1 Menambahkan Remote Upstream (Pertama Kali)
Di proyek baru Anda, tautkan repositori master Pakem Framework sebagai `upstream`:
```bash
git remote add upstream https://github.com/[username]/pakem-framework.git
```
Verifikasi remote:
```bash
git remote -v
# Output:
# origin    https://github.com/[username]/proyek-aplikasi-anda.git (fetch & push)
# upstream  https://github.com/[username]/pakem-framework.git (fetch & push)
```

### 3.2 Menjalankan Sinkronisasi Berkala
Kapan pun ada rilis baru di Pakem Framework:
1. Pastikan seluruh pekerjaan lokal di proyek Anda sudah dikomit (working tree bersih).
2. Ambil update dari upstream:
   ```bash
   git fetch upstream
   git merge upstream/main
   ```
3. Jika menggunakan driver `merge=ours`:
   - `KB/`, `.agents/rules/`, dan `.agents/skills/` akan ter-update otomatis.
   - `PROJECT_STATE.md`, `CHANGELOG.md`, dan `README.md` akan tetap aman menggunakan versi proyek Anda.

---

## 4. PENANGANAN MANUAL (JIKA TERJADI MERGE CONFLICT)

Jika konfigurasi `merge=ours` belum aktif dan terjadi merge conflict pada file state proyek, gunakan salah satu metode berikut:

### 4.1 Melalui GitHub Desktop (Metode Visual)
1. GitHub Desktop akan menampilkan dialog **Conflicted Files**.
2. Pada file `PROJECT_STATE.md` atau `CHANGELOG.md`, klik dropdown dan pilih **"Use Modified"** atau **"Use Ours"**.
3. Klik **Commit merge**.

### 4.2 Melalui Terminal CLI
Jalankan perintah sakti berikut:
```bash
# Memaksa Git menggunakan versi lokal untuk file state
git checkout --ours PROJECT_STATE.md CHANGELOG.md README.md

# Tandai resolved dan lanjutkan commit
git add PROJECT_STATE.md CHANGELOG.md README.md
git commit -m "chore: sync upstream framework sambil mempertahankan state proyek lokal"
```

---

## 5. PROTOKOL REKONSILIASI OLEH AI AGENT

Setelah sinkronisasi upstream selesai dilakukan oleh User, Agent wajib menjalankan SOP rekonsiliasi berikut:
1. **Inspeksi:** Membaca log atau rilis terbaru dari upstream (`git log -1` atau `CHANGELOG.md`).
2. **Audit Integritas:** Memverifikasi bahwa dokumen kebutuhan (`docs/01-planning/`), arsitektur (`docs/02-architecture/`), dan source code (`src/`) tidak terganggu.
3. **Internalisasi Aturan Baru:** Mengidentifikasi apakah ada skill baru atau aturan baru pada `.agents/rules/` yang perlu langsung dipatuhi.
4. **Pencatatan Progres:** Menambahkan catatan pada Bagian 4 `PROJECT_STATE.md`:
   ```markdown
   - YYYY-MM-DD: Sinkronisasi upstream Pakem Framework [Versi]. Seluruh aturan dan standar baru aktif.
   ```
5. **Pelaporan:** Memberikan ringkasan handoff kepada User bahwa Agent telah siap bekerja dengan standar terbaru.
