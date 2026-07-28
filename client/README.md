# 💻 Konveksi Jaya Client (Next.js Frontend)

[![Next.js](https://img.shields.io/badge/Next.js-14%2F15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18%2F19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x%2F4.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

Aplikasi web frontend berbasis **Next.js (App Router)** untuk **Sistem Manajemen Order & Produksi Sablon UMKM (Konveksi Jaya)**.

Aplikasi ini menyediakan antarmuka pengguna (UI) modern, responsif, dan interaktif untuk Owner/Admin, Staf Produksi, CS/Order, serta Portal Customer.

---

## 🚀 Fitur Utama Frontend

1. **Dashboard & Analitik Bisnis**
   - Ringkasan performa penjualan, status order aktif, alert stok bahan baku kritis, dan grafik keuangan real-time.
2. **Smart Upload & Visual Mockup Preview**
   - Interface drag-and-drop untuk upload berkas desain (PNG, SVG, PDF, PSD, AI).
   - Interactive canvas preview mockup posisi sablon pada kaos/jaket/kemeja.
3. **Manajemen Order & Tracking Produksi**
   - Kanban board & pipeline status pesanan (*Quotation*, *DP Paid*, *In-Design*, *In-Production*, *QC*, *Completed*).
   - Interface detail pesanan dengan histori log produksi.
4. **Manajemen Stok Bahan Baku (Inventory)**
   - Form input & penyesuaian stok kain, tinta, dan aksesoris konveksi.
5. **Customer & Order Portal**
   - Halaman publik untuk customer melihat quotation, approve desain, dan download invoice pesanan.

---

## 🛠️ Tech Stack Frontend

- **Framework:** Next.js (App Router `app/`)
- **Language:** TypeScript
- **Styling & Design System:** Tailwind CSS / CSS Modules
- **State Management & Fetching:** TanStack Query (React Query) / Axios / Fetch API
- **Icons & UI Utilities:** Lucide React, Radix UI / Shadcn UI
- **Package Manager:** `pnpm`

---

## 📁 Struktur Direktori Client (`client/`)

```text
client/
├── src/
│   ├── app/                   # Next.js App Router (Pages, Layouts, Routes)
│   │   ├── (auth)/            # Route Group Autentikasi (Login, Register, Reset)
│   │   ├── (dashboard)/       # Route Group Dashboard Admin (Orders, Inventory, Reports)
│   │   ├── portal/            # Customer External Portal (Approval Desain & Invoice)
│   │   ├── layout.tsx         # Root Layout
│   │   └── page.tsx           # Landing / Redirect Page
│   ├── components/            # UI Components (Buttons, Modals, Forms, Canvas Preview)
│   ├── lib/                   # Utility Functions, API Client Axios/Fetch, Auth Token Helper
│   ├── hooks/                 # Custom React Hooks
│   ├── types/                 # TypeScript Types & Interfaces (Matching Backend DTOs)
│   └── styles/                # Global CSS & Tailwind Config
├── public/                    # Static Assets (Images, Icons, Logos)
├── .env.example               # Template Environment Variables
├── next.config.mjs            # Konfigurasi Next.js
└── package.json               # Dependensi & Scripts Frontend
```

---

## 🏁 Panduan Memulai Development Frontend

### 1. Prasyarat System
- Node.js (v18+)
- pnpm (`npm install -g pnpm`)
- Backend Service NestJS berjalan di `http://localhost:3000`

### 2. Inisialisasi Proyek Next.js (Jika Belum Diinisialisasi)
Jika folder `client` masih kosong, Anda dapat menginisialisasi Next.js dalam folder `client`:
```bash
cd client
npx create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

### 3. Instalasi Dependensi & Environment
Salin `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```
Isi konfigurasi URL backend NestJS:
```env
NEXT_PUBLIC_API_URL="http://localhost:3000/api/v1"
```

### 4. Menjalankan Server Development Frontend
```bash
pnpm dev
```
Aplikasi Frontend Next.js akan berjalan di: **`http://localhost:3001`** atau **`http://localhost:3000`**.
