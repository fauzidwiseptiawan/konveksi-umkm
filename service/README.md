# ⚙️ Konveksi Jaya Backend Service (NestJS API)

[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?logo=nestjs)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.x-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?logo=swagger)](https://swagger.io/)

Service backend berbasis **NestJS (Modular Monolith)** yang melayani API untuk **Sistem Manajemen Order & Produksi Sablon UMKM (Konveksi Jaya)**.

---

## 🚀 Fitur Utama Backend

1. **Autentikasi & Keamanan (Production-Grade)**
   - Register, email verification link, login, logout, & profile management.
   - Rotasi Refresh Token otomatis via **HTTP-Only, Secure Cookie** (mencegah XSS/CSRF).
   - Password hashing menggunakan algoritma modern **Argon2id**.
   - Sistem **RBAC (Role-Based Access Control)** dinamis berbasis permission string (`<module>.<action>`).
2. **Smart Upload & Processing Desain (`StorageUtil` & `Sharp`)**
   - Upload file desain multi-format (PNG, JPG, SVG, AI, PSD, PDF).
   - Pemrosesan & kompresi gambar asinkron otomatis ke format WebP kualitas 80% menggunakan `sharp`.
3. **Manajemen Bahan Baku & Stok (Raw Materials)**
   - Tracking stok kain, tinta, benang, dan aksesoris per pesanan.
   - Estimasi & kalkulasi HPP otomatis.
4. **Tracking Order & Produksi**
   - Pipeline pesanan: *Quotation*, *DP Paid*, *In-Design*, *In-Production*, *Quality Control*, *Completed*.
   - Logging histori status produksi real-time.
5. **Invoicing & Keuangan**
   - Generasi invoice, pelacakan status pembayaran DP/Lunas, dan histori transaksi.
6. **Dokumentasi API Interactive (Swagger)**
   - Integrasi otomatis `nestjs-zod` untuk validasi schema DTO dan dokumentasi OpenAPI di `/docs`.

---

## 📁 Struktur Direktori Backend (`service/`)

```text
service/
├── prisma/                    # Konfigurasi Prisma, migrasi database, & seed data
├── schemas/                   # Schema JSON metadata untuk Generator CRUD
├── src/
│   ├── common/                # Reusable decorators, guards, pipes, interceptors, storage util
│   ├── config/                # Validasi Environment Variable berbasis Zod
│   ├── database/              # Global Prisma database service
│   ├── modules/               # Modul Fitur
│   │   ├── auth/              # JWT, Argon2, Refresh Token Rotation
│   │   ├── users/             # Manajemen User & Role
│   │   ├── mail/              # Email Service (Nodemailer)
│   │   ├── master/            # Modul Master (Customers, Products, Raw Materials, Orders, Invoices, Payments, Designs)
│   │   └── reports/           # Analytics & Financial Reporting
│   └── main.ts                # Entry point aplikasi NestJS
└── PRD_*.md                   # Dokumen Spesifikasi Produk (PRD)
```

---

## 🏁 Panduan Memulai Development Backend

### 1. Prasyarat System
- Node.js (v18+)
- pnpm (`npm install -g pnpm`)
- PostgreSQL 16 (Server aktif)

### 2. Instalasi Dependensi
```bash
cd service
pnpm install
```

### 3. Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env` di folder `service/`:
```bash
cp .env.example .env
```
Sesuaikan variabel environment berikut:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/konveksi_db?schema=public"
JWT_SECRET="super-secret-key"
JWT_REFRESH_SECRET="super-refresh-secret-key"
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="your-smtp-user"
SMTP_PASS="your-smtp-pass"
```

### 4. Database Migration & Seeding (Prisma)
```bash
# Generate Prisma Client
pnpm run prisma:generate

# Jalankan migrasi database
pnpm run prisma:migrate

# Jalankan database seeder (membuat admin default, role, & permissions)
pnpm run prisma:seed
```

### 5. Menjalankan Server Backend
```bash
# Mode Development (Watch mode)
pnpm run start:dev

# Mode Produksi (Build & Run)
pnpm run build
pnpm run start:prod
```

- **API Base URL:** `http://localhost:3000/api/v1`
- **Interactive Swagger UI:** `http://localhost:3000/docs`
