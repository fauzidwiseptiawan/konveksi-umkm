# NestJS Starter Kit + CRUD Generator & RBAC System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?logo=nestjs)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.x-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)

Sebuah boilerplate backend starter kit berbasis **NestJS** yang tangguh, modular, dan siap produksi, dilengkapi dengan **CLI CRUD Generator otomatis**, sistem **Role-Based Access Control (RBAC)** dinamis, modul **Autentikasi tingkat lanjut (JWT + Refresh Token Rotation)**, serta utilitas **Pengelolaan File & Kompresi Gambar**.

Boilerplate ini dirancang khusus untuk mempercepat pembangunan aplikasi Master Data/Admin Panel serta mendukung kolaborasi dengan AI coding assistant melalui modul kustomisasi skill bawaan.

---

## 🚀 Fitur Utama

1. **Autentikasi Lengkap & Aman (Production-Grade)**
   - Register, email verification (link-based), login, logout.
   - Rotasi Refresh Token otomatis (refresh token lama akan langsung di-revoke saat token baru terbit).
   - Pengiriman Refresh Token menggunakan HTTP-Only, Secure, & SameSite Cookie untuk mencegah ancaman XSS dan CSRF.
   - Fitur Lupa Password (Forgot / Reset Password) & Ubah Password (Change Password).
   - Password hashing menggunakan algoritma modern **argon2id** (bukan bcrypt standar).
2. **Sistem RBAC Dinamis (Role-Based Access Control)**
   - Autorisasi granular berbasis kode string permission (`<module>.<action>`, misal: `product.create`).
   - Route guard otomatis (`JwtAuthGuard` & `PermissionsGuard`) yang memverifikasi kecocokan permission user.
   - Penyematan decorator `@Permissions()` pada level controller.
3. **Generator CRUD Master Data (CLI)**
   - Generate modul CRUD lengkap (Controller, Service, Repository, Zod DTO, dan Entity) langsung dari file metadata schema (JSON) dalam hitungan detik.
   - Dukungan relasi database: **many-to-one**, **many-to-many**, dan **one-to-many**.
   - Kontrol visibilitas relasi dinamis per-endpoint (apakah relasi tampil di list/detail/keduanya/tidak sama sekali).
   - Opsi fitur bawaan: pagination, filtering, sorting, dan soft delete.
4. **Pengelolaan File & Kompresi Gambar (`StorageUtil`)**
   - Upload file langsung ke RAM (`memoryStorage()`) untuk divalidasi dengan `ParseFilePipe` bawaan NestJS.
   - Pemrosesan gambar secara asinkron (resize otomatis, kompresi kualitas 80%, konversi ke format WebP) menggunakan library `sharp`.
   - Penyimpanan berkas non-gambar secara mentah dengan ekstensi aslinya.
   - Penghapusan file lama dari disk secara otomatis saat memperbarui berkas.
5. **Dokumentasi API Otomatis (Swagger)**
   - Integrasi otomatis dengan `nestjs-zod` untuk sinkronisasi schema validasi langsung ke UI Swagger/OpenAPI.
6. **Custom AI Agent Skills**
   - Dilengkapi folder `.agents/` yang menyimpan petunjuk pengembangan terstruktur agar AI Coding Assistant (seperti Antigravity) langsung memahami arsitektur dan konvensi penulisan kode di project ini setelah Anda melakukan clone.

---

## 🛠️ Tech Stack & Standar

- **Framework:** NestJS (Modular Monolith)
- **Database ORM:** Prisma ORM 7 + PostgreSQL
- **Validasi:** Zod & `nestjs-zod`
- **Password Hash:** `argon2`
- **Keamanan:** JWT (`@nestjs/jwt` & `passport-jwt`)
- **Package Manager:** `pnpm`
- **Kompresi Image:** `sharp`
- **Formatting & Linting:** Prettier + ESLint

---

## 📁 Struktur Direktori Utama

```text
├── .agents/                    # Kustomisasi AI Agent (Skills & Panduan)
│   └── skills/
│       └── nestjs-crud-generator/
│           ├── SKILL.md        # Panduan Utama Skill Generator
│           └── references/     # Dokumen rujukan spesifik (Auth, RBAC, File Upload, dll.)
├── schemas/                    # Metadata schema JSON untuk Generator CRUD
├── prisma/                     # Konfigurasi Prisma, migrasi, dan seed
├── src/
│   ├── common/                 # Reusable decoratos, guards, pipes, interceptors, dan utils
│   │   ├── utils/
│   │   │   └── storage.util.ts # Utilitas Pengelolaan File & Sharp
│   │   └── constants/
│   │       └── permission.constants.ts
│   ├── config/                 # Validasi Env berbasis Zod
│   ├── database/               # Prisma service global
│   ├── modules/                # Modul Fitur (Auth, Users, Mail, dll.)
│   └── main.ts                 # Entry point aplikasi
```

---

## 🏁 Panduan Memulai

### 1. Prasyarat
Pastikan Anda sudah menginstal:
- Node.js (v18+)
- pnpm (`npm install -g pnpm`)
- Database PostgreSQL yang berjalan aktif

### 2. Kloning & Instalasi Dependensi
```bash
git clone https://github.com/fauzidwiseptiawan/admin-generator-crud.git
cd admin-generator-crud
pnpm install
```

### 3. Konfigurasi Environment
Salin file `.env.example` menjadi `.env` dan sesuaikan nilainya:
```bash
cp .env.example .env
```
Isi konfigurasi database (`DATABASE_URL`), JWT secret, dan kredensial SMTP mail server Anda.

### 4. Sinkronisasi Database (Prisma)
Jalankan migrasi database dan seed data awal (membuat admin default, role, dan permission):
```bash
# Generate Prisma Client
pnpm run prisma:generate

# Jalankan migrasi database
pnpm run prisma:migrate

# Jalankan database seeder
pnpm run prisma:seed
```

### 5. Menjalankan Aplikasi
```bash
# Mode development (dengan watch mode)
pnpm run start:dev

# Mode produksi
pnpm run build
pnpm run start:prod
```
- API Endpoint utama berjalan di: `http://localhost:3000/api/v1`
- Dokumentasi Swagger interaktif dapat diakses di: `http://localhost:3000/docs`

---

## 🛠️ CLI Commands & Script Lainnya

- **Linter & Formatter:**
  ```bash
  pnpm run lint      # Menjalankan ESLint & auto-fix
  pnpm run format    # Merapikan format kode dengan Prettier
  ```
- **Prisma Studio (GUI Database):**
  ```bash
  pnpm run prisma:studio
  ```
- **Sinkronisasi Permission:**
  Menyinkronkan daftar permission baru dari project ke database secara otomatis:
  ```bash
  pnpm generate:permission sync
  ```

---

## 🤖 Integrasi AI Agent (Gemini / Antigravity)

Project ini dilengkapi dengan **Workspace Customizations** di folder [.agents/](file:///Users/rezkikarmila/fauzi/programing/admin-genrator-crud/.agents). Jika Anda (atau tim developer Anda) menggunakan IDE yang kompatibel dengan AI Coding Assistant:
- Skill **NestJS CRUD Generator System** akan otomatis terbaca.
- AI akan langsung mengetahui seluruh aturan arsitektur, standar keamanan (seperti cookie dan token hash), cara memproses file upload dengan `StorageUtil`, hingga cara mengoperasikan CLI generator untuk membuat modul CRUD baru tanpa Anda perlu menjelaskannya secara manual.

---

## 📄 Lisensi

Project ini dilisensikan di bawah lisensi MIT - lihat file [LICENSE](file:///Users/rezkikarmila/fauzi/programing/admin-genrator-crud/LICENSE) untuk detail lengkap.
