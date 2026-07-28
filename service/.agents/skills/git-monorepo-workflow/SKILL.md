---
name: git-monorepo-workflow
description: Standar workflow Git Monorepo untuk proyek Konveksi (client & service), mencakup aturan commit message (Conventional Commits ber-scope), strategi push & pull (main & dev), serta filter git log berdasarkan folder. Gunakan skill ini setiap kali user meminta commit, push, pull, checkout branch, atau mengecek log git.
---

# 🌿 Git Monorepo Workflow Skill

Skill ini mengatur tata cara standar pengoperasian Git dalam struktur Monorepo yang mengombinasikan `service/` (Backend NestJS) dan `client/` (Frontend).

---

## 1. 📝 Konvensi Commit Message (Conventional Commits with Scope)

Setiap commit message **WAJIB** menggunakan format:
```text
<type>(<scope>): <deskripsi singkat>
```

### A. Definisi Scope:
- `service` : Perubahan kode di folder backend `service/` (API, Prisma, Auth, Controllers, dll).
- `client`  : Perubahan kode di folder frontend `client/` (UI, Components, Pages, State, dll).
- `docs`    : Perubahan dokumen PRD, README, atau panduan teknis.
- `root`    : Perubahan file konfigurasi root (`.gitignore`, `LICENSE`, `package.json` root).

### B. Definisi Type:
- `feat`    : Fitur baru.
- `fix`     : Perbaikan bug / error.
- `docs`    : Pembaruan dokumentasi.
- `style`   : Perapihan kode (formatting, missing semi-colons, Prettier, ESLint).
- `refactor`: Restrukturisasi kode tanpa mengubah fungsionalitas.
- `test`    : Penambahan atau perbaikan unit test / integration test.
- `chore`   : Maintenance, update dependensi, build config, CI/CD.

### C. Contoh Commit Message:
- `feat(service): add smart upload design endpoint with sharp compression`
- `feat(client): implement visual canvas mockup preview component`
- `fix(service): resolve argon2 password hash latency on auth login`
- `docs(root): update PRD and README monorepo architecture`

---

## 2. 🌿 Strategi Branch, Push & Pull

### A. Struktur Branch:
- `main` : Branch produksi (stable release).
- `dev`  : Branch utama pengembangan & integrasi harian.

### B. Prosedur Push:
1. Periksa branch aktif saat ini: `git branch --show-current`
2. Pastikan file ter-stage dan status bersih: `git status`
3. Jalankan push ke remote origin pada branch yang aktif:
   ```bash
   git push origin <current-branch>
   ```
4. Jika push branch baru pertama kali:
   ```bash
   git push -u origin <current-branch>
   ```

### C. Prosedur Pull:
1. Pastikan working tree bersih sebelum pull: `git status`
2. Jalankan pull dari remote origin:
   ```bash
   git pull origin <current-branch>
   ```

---

## 3. 🔍 Filter Git Log Berdasarkan Folder (`service` vs `client`)

Untuk melacak histori perubahan per komponen proyek:

### A. Melihat Log Spesifik Folder:
```bash
# Log singkat untuk BACKEND service
git log --oneline service/

# Log singkat untuk FRONTEND client
git log --oneline client/

# Log singkat untuk Dokumentasi & PRD
git log --oneline PRD*.md README.md
```

### B. Log dengan Detail Statistik Perubahan File:
```bash
git log --stat --oneline service/
```

### C. Log Berdasarkan Rentang Waktu / Author:
```bash
git log --since="1 week ago" --oneline service/
git log --author="Fauzi" --oneline client/
```

---

## 🤖 Operasional Agent AI (Automation Protocol)

Ketika USER memberikan instruksi berikut, AI Agent harus langsung menggunakan standar ini:

- **Instruksi "Commit":**
  1. Jalankan `git status` untuk mendeteksi lokasi file yang diubah (`service/` atau `client/`).
  2. Tentukan `scope` (`service`, `client`, `docs`, `root`) dan `type` yang sesuai.
  3. Jalankan `git add` & `git commit -m "<type>(<scope>): <pesan>"`.

- **Instruksi "Push":**
  1. Cek branch aktif dengan `git branch --show-current`.
  2. Jalankan `git push origin <branch_aktif>`.

- **Instruksi "Pull":**
  1. Cek branch aktif.
  2. Jalankan `git pull origin <branch_aktif>`.

- **Instruksi "Cek Log / History":**
  1. Jalankan `git log --oneline <folder>/` sesuai permintaan user.
