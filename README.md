# 🧵 Sistem Manajemen Order & Produksi Sablon UMKM (Konveksi Jaya)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.x-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react)](https://react.dev/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?logo=nestjs)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.x-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)

Sistem manajemen terintegrasi berbasis **Monorepo** untuk bisnis **Konveksi & Sablon UMKM (Konveksi Jaya)**. Memuat aplikasi **Frontend Next.js** dan **Backend NestJS API** yang mengelola seluruh ekosistem operasional: mulai dari manajemen order, tracking alur produksi, manajemen stok bahan baku, smart upload & preview desain produk, hingga pelaporan keuangan dan analitik bisnis secara real-time.

---

## 🏗️ Arsitektur Monorepo

```text
konveksi/
├── client/                    # 💻 Frontend Application (Next.js 16 App Router + Tailwind CSS)
│   ├── src/
│   │   └── app/               # Next.js App Router (Pages & Layouts)
│   ├── public/                # Static assets
│   └── README.md              # Dokumen Spesifik Frontend
│
├── service/                   # ⚙️ Backend Application (NestJS API + Prisma ORM)
│   ├── src/                   # Source code utama API backend
│   ├── prisma/                # Database schema, migrations, & seeders
│   ├── PRD_*.md               # Dokumen Spesifikasi Produk (PRD)
│   └── README.md              # Dokumen Spesifik Backend
│
├── .agents/                   # 🤖 Custom AI Agent Skills (Git Monorepo Workflow)
├── .gitignore                 # Git ignore rules
├── LICENSE                    # MIT License
└── README.md                  # Dokumentasi Utama Proyek (Root)
```

---

## 🚀 Fitur Utama Sistem

### 1. 🔐 Autentikasi & Keamanan (Production-Grade)
- **Multi-Role User System:** Akses kustom untuk Owner/Admin, Staf Produksi, CS/Order, dan Portal Customer.
- **Security Standard:** Hashing password dengan **Argon2id**, JWT Access Token & Refresh Token Rotation via HTTP-Only Secure Cookie.
- **Dynamic RBAC (Role-Based Access Control):** Autorisasi granular per modul (`<module>.<action>`).

### 2. 🎨 Smart Upload & Visual Mockup Preview
- **Upload Desain Multi-Format:** Support PNG, JPG, SVG, AI, PSD, PDF.
- **Auto-Kompresi & WebP Optimization:** Menggunakan engine `sharp` untuk kompresi kilat dan konversi WebP.
- **Interactive Canvas Mockup:** Generasi preview visual mockup sablon pada pakaian secara real-time sebelum diproduksi.

### 3. 📦 Manajemen Bahan Baku & Stok (Inventory)
- **Tracking Pemakaian Bahan:** Catat kebutuhan bahan baku (kain, tinta, benang, sablon) per order.
- **Kalkulasi HPP Akurat:** Estimasi HPP otomatis untuk akurasi penetapan margin keuntungan.
- **Alert Stok Kritis:** Notifikasi otomatis saat stok mendekati batas minimum.

### 4. 🔄 Order & Tracking Produksi
- **Pipeline Status Pesanan:** Status transparan (*Quotation*, *DP Paid*, *In-Design*, *In-Production*, *Quality Control*, *Completed*).
- **Visibilitas Tim:** Logging status produksi real-time yang dapat diakses oleh staf dan admin.

### 5. 📊 Laporan Keuangan & Analitik Bisnis
- **Invoicing & Status Pembayaran:** Pembayaran DP, pelunasan, serta pelacakan piutang.
- **Laporan Laba/Rugi & Analitik:** Dashboard penjualan, produk terlaris, dan transaksi harian.

---

## 🛠️ Tech Stack Monorepo

| Komponen | Teknologi | Keterangan |
|---|---|---|
| **Frontend App (`client/`)** | Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript | Aplikasi web interaktif & portal customer |
| **Backend API (`service/`)** | NestJS 10, Prisma ORM 7, PostgreSQL 16, Zod, Argon2id, Sharp | Service REST API & bisnis logika utama |
| **Dokumentasi API** | Swagger / OpenAPI (`nestjs-zod`) | Endpoint interactive UI di `/docs` |
| **Package Manager** | `pnpm` (Workspace Ready) | Pengelolaan dependensi monorepo efisien |

---

## 🌿 Strategi Branching & Git Workflow

Proyek ini dikelola menggunakan **Git Monorepo Workflow**:
- **`main`**: Branch produksi yang stabil dan siap di-deploy.
- **`dev`**: Branch aktif untuk pengembangan fitur harian dan integrasi.

### Format Commit Message (Conventional Commits):
- `feat(service): ...` $\rightarrow$ Untuk perubahan di backend `service/`
- `feat(client): ...` $\rightarrow$ Untuk perubahan di frontend `client/`
- `docs: ...` $\rightarrow$ Untuk pembaruan dokumentasi PRD / README

---

## 🏁 Panduan Memulai Development (Getting Started)

### 1. Prasyarat System
- **Node.js**: v18.x atau v20.x
- **pnpm**: `npm install -g pnpm`
- **PostgreSQL**: v16 (Server aktif)

---

### 2. Setup Backend Service (`service/`)

```bash
# 1. Masuk ke folder service
cd service

# 2. Install dependensi backend
pnpm install

# 3. Konfigurasi Environment Variables
cp .env.example .env
# Sesuaikan DATABASE_URL dan JWT_SECRET di .env

# 4. Generate Prisma & Database Seeder
pnpm run prisma:generate
pnpm run prisma:migrate
pnpm run prisma:seed

# 5. Jalankan server Backend (Development Mode)
pnpm run start:dev
```
- **Backend API URL:** `http://localhost:3000/api/v1`
- **Swagger Documentation:** `http://localhost:3000/docs`

---

### 3. Setup Frontend Application (`client/`)

```bash
# 1. Masuk ke folder client (di jendela terminal baru)
cd client

# 2. Install dependensi frontend
pnpm install

# 3. Konfigurasi Environment Variables
cp .env.example .env.local
# Pastikan NEXT_PUBLIC_API_URL="http://localhost:3000/api/v1"

# 4. Jalankan server Frontend (Development Mode)
pnpm dev
```
- **Frontend App URL:** `http://localhost:3000` atau `http://localhost:3001`

---

## 📚 Dokumen Spesifik Sub-Sistem

Untuk panduan teknis yang lebih detail per modul, silakan baca dokumentasi masing-masing sub-folder:
- 📖 [Dokumentasi Backend Service (`service/README.md`)](service/README.md)
- 📖 [Dokumentasi Frontend Client (`client/README.md`)](client/README.md)
- 📜 [Lisensi Proyek (`LICENSE`)](LICENSE)

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE). Copyright (c) 2026 Fauzi Dwi Septiawan.
