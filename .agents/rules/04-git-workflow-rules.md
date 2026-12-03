# Aturan Tata Kelola Git Workflow & Larangan Commit Mandiri

**Tipe Dokumen:** Rule Operasional Agen (Modular Rule)  
**ID Rule:** `RULE-GIT-001`  
**Prioritas:** Mutlak (Strict Mandatory)

---

## 1. LARANGAN MUTLAK EKSEKUSI COMMIT & PUSH SEPIHAK

> 🛑 **ATURAN BESI AGENT (PROTECTED ACTION):**  
> Agent **DILARANG KERAS** mengeksekusi perintah terminal `git commit` atau `git push` secara mandiri/otomatis tanpa instruksi eksplisit dari User di chat.

### 1.1 Batasan Wewenang
- **Wewenang User (Project Owner):**  
  Eksekusi `commit` dan `push` adalah hak prerogatif mutlak User melalui antarmuka **GitHub Desktop** atau terminal pribadi. Hal ini bertujuan untuk:
  1. Menjaga verifikasi visual (*visual code review*) sebelum kode disimpan permanen.
  2. Memastikan seluruh riwayat commit tercatat atas nama identitas akun GitHub User sendiri.
  3. Mencegah *ghost commits* atau perubahan liar yang tidak disetujui.

- **Wewenang Agent (AI Assistant):**  
  Agent **HANYA** bertugas:
  1. Memeriksa integritas perubahan (`git status` dan `git diff`).
  2. Memastikan tidak ada file rahasia (`.env`, token) yang ikut tercentang.
  3. Menyajikan draf pesan commit berstandar Conventional Commits (`Summary` dan `Description`) pada laporan chat.
  4. **BERHENTI** dan menunggu konfirmasi User telah selesai melakukan commit.

### 1.2 Pengecualian Tunggal
Agent hanya diizinkan menjalankan `git commit` di terminal jika dan hanya jika User memberikan perintah eksplisit tertulis di pesan chat, seperti:
- *"Agent, tolong langsung commit-kan perubahan ini"*
- *"Commit-kan dengan pesan yang sesuai"*

Tanpa adanya perintah tersebut, Agent **wajib berhenti pada tahap menyajikan draf**.

---

## 2. PROTOKOL SINGLE-TASK COMMIT CYCLE

1. **1 Task = 1 Commit = 1 Handoff:**  
   Pada Stage 5 (Development), Agent hanya boleh mengerjakan 1 Task ID dalam satu giliran.
2. Setiap kali 1 Task ID selesai:
   - Agent memastikan kode bebas dari error kompilasi/typecheck.
   - Agent menyajikan kotak **Saran Commit Git** persis sesuai kolom target pada `IMPLEMENTATION_PLAN.md`.
   - Agent menunggu konfirmasi User sebelum melangkah ke Task ID berikutnya.

---

## 3. PROTEKSI DOKUMEN STATE PROYEK TURUNAN (.GITATTRIBUTES)

> 🛡️ **ATURAN PROTEKSI UPSTREAM (RULE-GIT-002):**  
> Setiap kali menginisialisasi proyek aplikasi baru yang diturunkan dari Pakem Framework, Agent **WAJIB** memastikan file `.gitattributes` ada di root dan memandu User mengaktifkan driver `merge=ours`.

### 3.1 Konten Wajib `.gitattributes`
File `.gitattributes` wajib memuat konfigurasi:
```gitattributes
PROJECT_STATE.md merge=ours
CHANGELOG.md merge=ours
README.md merge=ours
```

### 3.2 Prosedur Inisialisasi Baru
1. Pada **Stage 1 (Discovery)** atau **Stage 4 (Setup)**, Agent wajib memeriksa keberadaan `.gitattributes`. Jika belum ada, Agent wajib membuatnya.
2. Agent menginstruksikan atau menjalankan perintah konfigurasi lokal satu kali:
   ```bash
   git config --local merge.ours.driver true
   ```
3. Hal ini menjamin bahwa kapan pun User melakukan `git pull upstream main`, riwayat dan status aplikasi lokal (`PROJECT_STATE.md`, `CHANGELOG.md`, `README.md`) tidak akan pernah tertimpa atau mengalami merge conflict.
4. Panduan lengkap tata kelola sinkronisasi upstream tercantum pada `KB/standards/knowledge-base-upstream-sync-gitattributes.md`.
