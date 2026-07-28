# 🧵 Sistem Manajemen Order & Produksi Sablon UMKM (Konveksi Jaya)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?logo=nestjs)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.x-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)

Sistem manajemen terintegrasi untuk bisnis **Konveksi & Sablon UMKM** yang dirancang untuk mengelola seluruh ekosistem operasional: mulai dari manajemen order, tracking alur produksi, manajemen stok bahan baku, smart upload & preview desain produk, hingga pelaporan keuangan dan analitik bisnis secara real-time.

---

## 🚀 Fitur Utama

### 1. 🔐 Autentikasi & Keamanan (Production-Grade)
- **Authentikasi Berkelanjutan:** Multi-role user (Owner/Admin, Staf Produksi, CS/Order, Customer).
- **Security Standard:** Hashing password dengan **Argon2id**, JWT Access Token & Refresh Token Rotation.
- **Dynamic RBAC (Role-Based Access Control):** Otentikasi granular berbasis permission string per modul (`<module>.<action>`).

### 2. 🎨 Smart Upload & Preview Desain
- **Upload Desain Multi-Format:** Mendukung file desain vektor/raster (PNG, JPG, SVG, AI, PSD, PDF).
- **Auto-Kompresi & Optimasi WebP:** Menggunakan engine `sharp` untuk optimasi gambar kilat dan penyimpanan efisien.
- **Visual Mockup Preview:** Generasi preview visual mockup produk sebelum diproduksi untuk meminimalisir kesalahan cetak.

### 3. 📦 Manajemen Bahan Baku & Stok (Inventory)
- **Tracking Pemakaian Bahan:** Catat kebutuhan bahan baku (kain, tinta, benang, sablon) per pesanan.
- **Perhitungan HPP Akurat:** Estimasi HPP otomatis untuk margin keuntungan yang lebih presisi.
- **Alert Stok Kritis:** Notifikasi otomatis ketika stok bahan mendekati batas minimum.

### 4. 🔄 Order & Tracking Produksi
- **Pipeline Pesanan:** Status pesanan transparan (*Quotation*, *DP Paid*, *In-Design*, *In-Production*, *Quality Control*, *Completed*).
- **Visibilitas Tim:** Staf produksi dan admin dapat memantau progres pengerjaan secara real-time.

### 5. 📊 Laporan Keuangan & Analitik Bisnis
- **Invoicing & Status Pembayaran:** Pembayaran DP, pelunasan, serta pelacakan piutang.
- **Laporan Laba/Rugi & Analitik:** Dashboard performa penjualan, produk terlaris, dan histori transaksi.

---

## 🛠️ Tech Stack

- **Backend Framework:** NestJS (Modular Monolith architecture)
- **ORM & Database:** Prisma ORM 7 + PostgreSQL 16
- **Data Validation:** Zod & `nestjs-zod`
- **Security:** Passport JWT, Cookie Parser, Argon2id
- **Image Processing:** Sharp
- **API Documentation:** Swagger / OpenAPI
- **Package Manager:** `pnpm`

---

## 📁 Struktur Direktori

```text
konveksi/
├── service/                   # Backend Application (NestJS API)
│   ├── src/                   # Source code utama backend
│   │   ├── common/            # Guards, Interceptors, Decorators, Storage Utils
│   │   ├── config/            # Validasi Environment Variable (Zod)
│   │   ├── database/          # Service Database (Prisma)
│   │   └── modules/           # Modul fitur (Auth, Users, Products, Orders, dll.)
│   ├── prisma/                # Schema Prisma, Migrasi, & Database Seeder
│   └── schemas/               # JSON Schema Metadata untuk CRUD Generator
├── client/                    # Frontend Application (Client Web)
├── PRD_Sistem_Manajemen_Sablon_UMKM.md     # PRD Utama Konveksi & Sablon
├── PRD_Smart_Upload_Desain_dan_Preview_Produk.md  # PRD Feature Upload & Preview
├── PRD_Reporting_dan_Analitik_Konveksi.md  # PRD Feature Reporting & Analytics
├── .gitignore                 # Git ignore configuration
├── LICENSE                    # MIT License
└── README.md                  # Dokumentasi Proyek
```

---

## 🌿 Strategi Branching Git

Proyek ini menggunakan 2 branch utama:
- **`main`**: Branch produksi yang stabil dan siap di-deploy.
- **`dev`**: Branch aktif untuk pengembangan fitur baru, testing, dan integrasi modul.

---

## 🏁 Panduan Memulai Development

### 1. Prasyarat System
- **Node.js**: v18.x atau v20.x
- **pnpm**: `npm install -g pnpm`
- **PostgreSQL**: v16 (Server aktif)

### 2. Kloning & Instalasi Dependensi

```bash
# Clone repository
git clone <repository-url>
cd konveksi/service

# Install dependensi backend
pnpm install
```

### 3. Setup Environment Variable
Salin file `.env.example` ke `.env` di folder `service/`:
```bash
cp .env.example .env
```
Sesuaikan konfigurasi `DATABASE_URL`, `JWT_SECRET`, dan kredensial SMTP mail service.

### 4. Database Setup & Seeding
```bash
# Generate Prisma Client
pnpm run prisma:generate

# Jalankan Migrasi Database
pnpm run prisma:migrate

# Jalankan Seeder (Admin default, Role, & Permissions)
pnpm run prisma:seed
```

### 5. Menjalankan Backend Service
```bash
# Development Mode (Watch Mode)
pnpm run start:dev

# Production Build & Run
pnpm run build
pnpm run start:prod
```

- **API Base URL:** `http://localhost:3000/api/v1`
- **Swagger Documentation:** `http://localhost:3000/docs`

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE). Copyright (c) 2026 Fauzi Dwi Septiawan.
