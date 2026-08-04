---
name: datatable-standard
description: Standar workflow dan implementasi reusable DataTable komprehensif untuk proyek Konveksi dengan server-side pagination, sorting, debounced search, dan dynamic backend filtering yang selaras dengan ListQueryParams backend NestJS. Gunakan skill ini setiap kali membuat atau memperbarui halaman daftar data (list/datatable).
---

# Standar Reusable DataTable Komprehensif (Client Konveksi)

Dokumen ini mendefinisikan standar arsitektur dan panduan penggunaan komponen **Reusable DataTable** di aplikasi frontend Next.js/React (`client`). Seluruh halaman daftar data (misal: produk, bahan baku, role, pengguna, pesanan, dll.) **WAJIB** mengikuti standar ini agar perilaku pencarian, pengurutan, penyaringan, dan paginasi konsisten dengan endpoint backend (`NestJS`).

---

## 1. Arsitektur Parameter Query Backend (`ListQueryParams`)

Backend NestJS menggunakan decorator `@ApiQueryPagination()` yang menerima parameter query standar berikut:

| Parameter | Tipe | Default | Deskripsi |
| :--- | :--- | :--- | :--- |
| `page` | `number` | `1` | Nomor halaman (1-indexed). |
| `limit` | `number` | `10` | Jumlah baris per halaman (misal: `10`, `20`, `50`, `100`). |
| `sort` | `string` | `"createdAt"` | Nama properti/kolom yang diurutkan (misal: `name`, `createdAt`, `price`). |
| `order` | `"asc" \| "desc"` | `"desc"` | Arah pengurutan (`asc` untuk A-Z/terlama, `desc` untuk Z-A/terbaru). |
| `search` | `string` | `undefined` | Kata kunci pencarian global. |
| `include` | `boolean` | `true` | Apakah menyertakan relasi entitas pada hasil response. |
| `[key: string]` | `any` | `undefined` | Filter kustom spesifik entitas (misal: `status`, `roleId`, `minStock`). |

---

## 2. Struktur Komponen & Custom Hook

Seluruh utilitas DataTable berada di folder: `@/components/ui/data-table`

```
client/src/components/ui/data-table/
├── use-data-table.ts           # Custom hook pengelola state DataTable & parameter API
├── data-table-column-header.tsx # Header kolom interaktif untuk sorting (asc/desc/reset)
├── data-table-pagination.tsx   # Navigasi paginasi & pemilih limit (rows per page)
├── data-table-faceted-filter.tsx # Filter dropdown multi-select/single-select
├── data-table-skeleton.tsx     # Skeleton loading komponen presisi untuk Table & Grid
├── data-table-toolbar.tsx      # Baris toolbar (search bar, filter slots, action slots, view switcher)
├── data-table.tsx              # Komponen utama DataTable (support Table view & Grid view)
└── index.ts                    # Entry point re-export
```

### 2.1. Standar Struktur Komponen Modul Fitur (Feature Component Architecture)

Setiap halaman list data pada route `app/(main)/dashboard/[feature]/` **WAJIB** terisolasi secara modular di folder `_components/` dengan dekomposisi terstruktur berikut:

```
src/app/(main)/dashboard/[feature]/
├── page.tsx                           # Page Entry Point
└── _components/
    ├── index.ts                       # Public Exports
    ├── [feature]-view.tsx             # Main Container/Orchestrator (< 100 baris)
    ├── [feature]-header.tsx           # Page Header & Info Callout Guide Banner
    ├── [feature]-columns.tsx          # Hook/Factory Definisi Kolom TanStack Table
    ├── [feature]-grid-card.tsx        # Komponen Kartu untuk mode tampilan Grid
    ├── [feature]-actions.tsx          # Komponen Row Actions Dropdown Menu (Edit, Delete, dll.)
    └── [feature]-dialog.tsx           # Form Modal Dialog (Create/Edit Data)
```

---

## 3. Cara Penggunaan (`Usage Pattern`)

### Langkah 1: Gunakan `useDataTable` Hook pada View Component

```tsx
import { useDataTable } from "@/components/ui/data-table";

export function ExampleView() {
  const {
    queryParams,    // Objek ListQueryParams siap pakai untuk React Query
    page,
    setPage,
    limit,
    setLimit,
    search,
    setSearch,
    sort,
    order,
    handleSort,     // (columnKey: string) => void
    filters,
    setFilter,      // (key: string, value: any) => void
    resetFilters,
  } = useDataTable({
    initialSort: "createdAt",
    initialOrder: "desc",
    initialLimit: 10,
    initialFilters: { status: "ALL" },
  });

  // Query React Query secara langsung menerima queryParams
  const { data, isLoading, isError, error } = useProducts(queryParams);
}
```

### Langkah 2: Definisikan Kolom TanStack Table (`ColumnDef`)

Gunakan `<DataTableColumnHeader />` pada properti `header` agar kolom mendukung pengurutan server-side:

```tsx
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import type { Product } from "@/types/entities/product.types";

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: () => (
      <DataTableColumnHeader
        title="Nama Produk"
        sortKey="name"
        currentSort={sort}
        currentOrder={order}
        onSortOrder={setSortOrder}
      />
    ),
    cell: ({ row }) => <span className="font-semibold">{row.original.name}</span>,
  },
  {
    accessorKey: "price",
    header: () => (
      <DataTableColumnHeader
        title="Harga"
        sortKey="price"
        currentSort={sort}
        currentOrder={order}
        onSortOrder={setSortOrder}
      />
    ),
    cell: ({ row }) => formatRupiah(row.original.price),
  },
  // ... kolom lainnya
];
```

### Langkah 3: Rendering Komponen `<DataTable />`

```tsx
<DataTable
  columns={columns}
  data={items}
  meta={meta} // { page, limit, total, totalPages } dari response backend
  isLoading={isLoading}
  isError={isError}
  error={error}
  // State controller
  page={page}
  limit={limit}
  onPageChange={setPage}
  onLimitChange={setLimit}
  search={search}
  onSearchChange={setSearch}
  sort={sort}
  order={order}
  onSortChange={handleSort}
  // Optional Toolbar & Filter Slots
  searchPlaceholder="Cari produk..."
  filterSlots={
    <DataTableFacetedFilter
      title="Status"
      value={filters.status}
      options={[
        { label: "Semua Status", value: "ALL" },
        { label: "Aktif", value: "ACTIVE" },
        { label: "Non-Aktif", value: "INACTIVE" },
      ]}
      onChange={(val) => setFilter("status", val)}
    />
  }
  actionSlots={
    <Button onClick={handleCreate}>
      <Plus className="mr-2 size-4" /> Tambah Produk
    </Button>
  }
  // Optional Grid View Renderer
  viewMode={viewMode}
  onViewModeChange={setViewMode}
  renderGridItem={(product) => <ProductCard key={product.id} product={product} />}
/>
```

---

## 4. Prinsip & Aturan Wajib (`Rules & Standards`)

1. **Auto Reset Page ke 1**:
   Tiap kali `search` atau `filter` berubah, `useDataTable` secara otomatis mereset `page` ke 1 agar pengguna tidak terjebak pada halaman kosong jika jumlah total baris berkurang.
2. **Debounce Search Input**:
   Kata kunci pencarian di-debounce 300ms sebelum memperbarui `queryParams` agar tidak melakukan SPAM request ke API server pada setiap ketikan tombol keyboard.
3. **Smooth Skeleton Loading & Transition**:
   Gunakan komponen `DataTableTableSkeleton` untuk tampilan tabel dan `DataTableGridSkeleton` untuk tampilan kartu grid. Selalu berikan prop `isLoading` (initial load) dan `isFetching` (refetching pada perpindahan halaman/filter) dari React Query ke `<DataTable isLoading={isLoading} isFetching={isFetching} />` untuk memastikan transisi pemuatan data berlangsung mulus tanpa layout shift yang mengganggu.
4. **Empty & Error States**:
   DataTable harus selalu memiliki penanganan state yang ramah pengguna (Skeleton loader saat `isLoading`, kartu pesan error yang informatif saat `isError`, dan visual state kosong yang memuat tombol reset filter jika `data.length === 0`).
5. **Responsif & Estetik**:
   Tabel mendukung scroll horizontal pada layar kecil, tombol pagination responsif, dan opsi switcher ke tampilan kartu (Grid mode) jika tipe data lebih pas ditampilkan secara visual.
6. **Hindari Kartu KPI pada Modul Master Data**:
   Halaman Master Data (seperti Produk, Bahan Baku, Role, Pengguna, Kategori) **TIDAK BOLEH** dipaksakan memiliki kartu KPI ringkasan. Master Data harus berfokus pada efisiensi tampilan daftar tabel yang bersih, cepat, dan responsif. Kartu KPI hanya diperbolehkan pada modul Dasbor/Analitis/Laporan Keuangan.
