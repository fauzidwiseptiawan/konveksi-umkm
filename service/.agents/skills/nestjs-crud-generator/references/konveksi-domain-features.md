# Fitur Domain Konveksi & Standar Arsitektur Terapan

Dokumen ini mencatat fitur-fitur spesifik studi kasus **Manajemen Konveksi** dan standar konvensi yang telah diimplementasikan pada proyek ini.

---

## 0. Standar Primary Key & Foreign Key (UUID) & Modular Seeder

- Seluruh tabel/model pada Prisma Schema menggunakan format **UUID (v4)** sebagai Primary Key (`id String @id @default(uuid())`) dan Foreign Key (`String`).
- Seluruh Controller `@Param('id')` divalidasi menggunakan `ParseUUIDPipe`.
- Seluruh Zod DTO untuk ID menggunakan `z.string().uuid()`.
- **Modular Seed Architecture** (`prisma/seeds/`):
  - `01-permissions-roles-users.seed.ts`: Seeding izin, role, dan akun pengguna (Prisma auto-generated UUID).
  - `02-customers.seed.ts`: Seeding data pelanggan (Prisma auto-generated UUID).
  - `03-raw-materials.seed.ts`: Seeding bahan baku/inventory (Prisma auto-generated UUID).
  - `04-products-bom.seed.ts`: Seeding produk jual & Bill of Materials (BOM) (Prisma auto-generated UUID).
  - `05-orders.seed.ts`: Seeding pesanan & item pesanan (Prisma auto-generated UUID).
  - `06-invoices.seed.ts`: Seeding faktur pembayaran (Prisma auto-generated UUID).
  - `seed.ts`: Main entry point yang mengorkestrasi seeder modular secara berurutan.

---

## 1. Modul Domain Konveksi (Fase 4 Implementation)

### A. Customer (Pelanggan)
- **Field Utama**: `name`, `phone`, `email`, `address`, `photoUrl`, `npwp`, `notes`.
- **Upload Berkas**: Mengompresi foto ke format WebP (maks 400x400px) via `StorageUtil`.
- **Aturan Hapus**: Soft delete (`deletedAt`). Menolak penghapusan jika pelanggan masih memiliki order dengan status aktif (`notIn: ['DELIVERED', 'CANCELLED']`).

### B. RawMaterial (Barang Baku)
- **Field Utama**: `name`, `code` (unik), `unit` (meter, kg, roll, pcs), `stock`, `minStock`, `description`.
- **Stock Adjustment**: Endpoint khusus `PATCH /api/v1/raw-materials/:id/stock` dengan body `{ delta: number, note: string }` untuk menambah (+) atau mengurangi (-) stok.
- **Low Stock Filter**: Query parameter `lowStock=true` untuk memfilter bahan baku yang stoknya di bawah batas minimum (`stock < minStock`).
- **Aturan Hapus**: Soft delete. Menolak penghapusan jika bahan baku terikat dalam komposisi BOM produk apapun.

### C. Product & BOM (Barang Jual & Bill of Materials)
- **Field Utama**: `name`, `sku` (unik), `price`, `unit` (pcs, lusin), `description`, `status` (`ACTIVE`/`INACTIVE`).
- **BOM (Bill of Materials)**: Tabel relasi `ProductMaterial` yang mencatat kebutuhan barang baku per produk.
- **Manajemen BOM**: Endpoint `PUT /api/v1/products/:id/materials` yang secara atomik mengganti seluruh komposisi bahan baku produk menggunakan transaksi Prisma.

### D. Order & OrderItem (Pesanan & Detail Ukuran)
- **Auto Order Number**: Format `ORD-YYYYMM-XXXX` dibuat secara otomatis berdasarkan nomor urut bulan berjalan.
- **Order Item**: Mendukung pilihan ukuran (`XS`, `S`, `M`, `L`, `XL`, `XXL`, `XXXL`, `FREE_SIZE`). Harga satuan (`unitPrice`) otomatis mengambil dari harga barang jual atau bisa di-override manual.
- **Kalkulasi Otomatis**: `totalAmount` dihitung secara otomatis dari sum(`quantity × unitPrice`).
- **State Machine Status Order**:
  - `PENDING` $\rightarrow$ `CONFIRMED` $\rightarrow$ `IN_PRODUCTION` $\rightarrow$ `READY` $\rightarrow$ `DELIVERED`
  - Status `CANCELLED` dapat dipicu dari status manapun kecuali yang sudah `DELIVERED`.
- **Auto-Invoice Trigger**: Saat status diubah ke `CONFIRMED`, sistem secara otomatis membuatkan record `Invoice` baru jika belum ada.
- **Date Range Filter**: Query parameter `startDate` dan `endDate` (Format: `YYYY-MM-DD`) untuk memfilter pesanan berdasarkan tanggal `orderedAt` (mengcover 00:00:00 hingga 23:59:59.999).

### E. Invoice (Faktur Tagihan)
- **Auto Invoice Number**: Format `INV-YYYYMM-XXXX`.
- **Mark as Paid**: Endpoint `PATCH /api/v1/invoices/:id/mark-paid` dengan body `{ paymentMethod, paidAt, notes }`.
- **Frontend Print Handling**: Layout dan cetak faktur diatur sepenuhnya di sisi Frontend (misal menggunakan UI component React/Next.js/Vue + window.print / PDF generator) dengan mengonsumsi data detail faktur dari `GET /api/v1/invoices/:id`.

---

## 2. Standar Pagination, Sorting, Search & Query Params

### Standardisasi Parameter URL Query
 Seluruh endpoint `GET` list menggunakan konvensi parameter tunggal:
 - `page`: Nomor halaman (default: `1`)
 - `limit`: Jumlah data (default: `10`, max: `100`)
 - `sort`: Kolom pengurutan (default: `createdAt`)
 - `order`: Arah pengurutan (`asc` / `desc` | default: `desc`)
 - `search`: String kata kunci pencarian

### Reusable Swagger Query Decorator (`ApiQueryPagination`)
Dibuat helper decorator di `src/common/decorators/api-query-params.decorator.ts`:
```typescript
@ApiQueryPagination({
  sortFields: ['orderNumber', 'totalAmount', 'orderedAt', 'createdAt'],
  extraQueries: [
    { name: 'status', required: false, enum: [...] },
    { name: 'startDate', required: false, type: String, example: '2026-07-01' },
    { name: 'endDate', required: false, type: String, example: '2026-07-31' },
  ],
})
```

---

## 3. Pemisahan Controller & Swagger Decorator (`*.swagger.ts`)

Untuk menjaga controller tetap bersih dan fokus pada HTTP handling, seluruh metadata OpenAPISwagger dipisahkan ke dalam file `*.swagger.ts`:

```
src/modules/master/<module>/
├── <module>.controller.ts  ← Menggunakan decorator dari <module>.swagger.ts
└── <module>.swagger.ts     ← Membungkus ApiBearerAuth, ApiOperation, ApiResponse, ApiQueryPagination dengan applyDecorators()
```

---

## 4. Pola Hirarki Seed Database (6 Level Structural Seed)

Skrip `prisma/seed.ts` menggunakan alur hirarki idempotensial:

1. **Level 1 (Core)**: 32 Permissions, Roles (`admin`, `staff`), Users (`admin@example.com`, `staff@example.com`).
2. **Level 2 (Customers)**: PT Maju Bersama Garment, CV Seragam Indonesia, Budi Santoso.
3. **Level 3 (Raw Materials)**: Kain Katun Combed 30s, Kain American Drill, Kain Fleece, Benang, Kancing.
4. **Level 4 (Products & BOM)**: Kaos Polos, Kemeja Seragam, Hoodie + Komposisi BOM.
5. **Level 5 (Orders & Items)**: Sampel order `PENDING`, `CONFIRMED`, `DELIVERED` dengan detail item dan ukuran.
6. **Level 6 (Invoices)**: Sampel faktur `UNPAID` dan `PAID`.
