---
name: responsive-layout-standard
description: Standar tata letak dan antarmuka web responsif (Mobile & Desktop) untuk proyek Konveksi. Gunakan skill ini setiap kali membuat halaman baru, mendesain komponen UI, mengatur grid, form, tabel, navigasi, atau memperbaiki tampilan agar adaptif dan nyaman di perangkat mobile maupun desktop.
---

# Standar Layout & Desain Web Responsif Mobile/Desktop (Client Konveksi)

Dokumen ini mendefinisikan standar **Desain & Layout Responsif** yang wajib diterapkan pada seluruh antarmuka aplikasi frontend Konveksi (`client`). Tujuan standar ini adalah memastikan pengalaman pengguna (UX) yang cepat, nyaman, dan estetik di semua perangkat: HP (Mobile), Tablet, hingga Desktop Layar Lebar.

---

## 1. Breakpoint Standar Tailwind CSS

Gunakan titik henti (*breakpoint*) standar Tailwind CSS berikut secara konsisten:

| Breakpoint | Ukuran Layar | Target Perangkat | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| `default` | `< 640px` | Smartphone Portrait | Layout 1 kolom, stacked buttons, bottom sheet, full width cards. |
| `sm` | `>= 640px` | Smartphone Landscape / Small Tablet | Grid 2 kolom ringan, inline form fields sederhana. |
| `md` | `>= 768px` | Tablet Portrait (iPad) | Modal/Sheet sedang, table scroll horizontal, flex-row action toolbar. |
| `lg` | `>= 1024px` | Laptop / Tablet Landscape | Sidebar navigasi terbuka (expanded), grid 3-4 kolom, DataTable lengkap. |
| `xl` | `>= 1280px` | Desktop Wide | Dashboard multi-panel, KPI grid luas, layout dual-pane. |
| `2xl` | `>= 1536px` | Ultra-Wide Monitor | `max-w-7xl` container margin auto centering. |

---

## 2. Prinsip Layout Responsif Utama

### 2.1. Dynamic Grid & Flexible Containers

Hindari hardcoding lebar fixed (`w-[500px]`, `w-[1200px]`). Selalu gunakan kelas fleksibel dan responsif:

- **Main Content Container**:
  ```tsx
  <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
    {/* Page Header, Cards, Table */}
  </div>
  ```

- **Adaptive Dashboard Grid**:
  ```tsx
  {/* 1 Kolom di Mobile, 2 di Tablet, 4 di Desktop */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <StatCard />
    <StatCard />
    <StatCard />
    <StatCard />
  </div>
  ```

- **Form Layout Grid**:
  ```tsx
  {/* Field form berdampingan di desktop, tumpuk di mobile */}
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div className="space-y-1.5">
      <Label>Nama Depan</Label>
      <Input />
    </div>
    <div className="space-y-1.5">
      <Label>Nama Belakang</Label>
      <Input />
    </div>
  </div>
  ```

---

## 3. Adaptasi Komponen UI (Mobile vs Desktop)

### 3.1. Filter & Search Toolbar (`DataTableToolbar`)
- **Mobile (`< 640px`)**: Search bar dan tombol filter/tambah tumpuk secara vertikal (`flex-col gap-3 w-full`).
- **Desktop (`>= 640px`)**: Sejajar dalam 1 baris (`flex-row items-center justify-between gap-4`).

```tsx
<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
  <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2">
    <Input className="w-full sm:w-72" placeholder="Cari..." />
    <FilterDropdown className="w-full sm:w-auto" />
  </div>
  <Button className="w-full sm:w-auto">
    <Plus className="mr-2 size-4" /> Tambah Data
  </Button>
</div>
```

### 3.2. Data Table vs Card Grid View
- **Desktop (`>= 1024px`)**: Tampilan Tabel (`<Table />`) dengan kolom lengkap, badge status, dan row action.
- **Mobile (`< 1024px`)**:
  - Gunakan `ScrollArea` / `overflow-x-auto` jika tabel harus tetap berbentuk kolom.
  - ATAU sediakan opsi switcher ke tampilan kartu (`Grid View`) menggunakan prop `renderGridItem` dari `DataTable` agar pengguna HP tidak perlu scroll horizontal secara berlebihan.

### 3.3. Modal / Dialog vs Sheet Form Panel
- Gunakan standar `responsive-sheet-standard` (`Sheet` dari samping kanan/bawah) untuk form entri data dan pratinjau detail.
- **Mobile**: Lebar `w-full` (100% viewport), tombol action di footer tumpuk vertikal (`flex-col-reverse`).
- **Desktop**: Panel slide-over `sm:max-w-lg` atau `md:max-w-xl` dengan tombol footer sejajar (`sm:flex-row justify-end`).

### 3.4. Sidebar & Navigasi Utama
- **Mobile**: Sidebar tersembunyi, dapat dibuka via tombol Hamburger Menu (`<Sheet side="left">`).
- **Desktop**: Sidebar tetap di posisi kiri (`fixed` / `sticky`) dengan opsi collapsible mini mode.

---

## 4. Tipografi & Ukuran Sentuh (Touch Targets)

1. **Ukuran Tombol & Input Minimum di Mobile**:
   Elemen interaktif (tombol, input, dropdown) harus berukuran minimal `h-10` (40px) pada layar sentuh mobile agar mudah ditekan tanpa salah sentuh.
2. **Fluid Typography & Truncation**:
   - Judul halaman: `text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight`.
   - Teks sekunder: `text-xs sm:text-sm text-muted-foreground`.
   - Gunakan `truncate` atau `line-clamp-1` / `line-clamp-2` pada judul tabel/kartu di layar HP agar tidak merusak layout.

---

## 5. Checklist Verifikasi Layout Responsif

Sebelum menyelesaikan tugas pengembangan antarmuka (UI), selalu lakukan verifikasi pada 3 ukuran viewport berikut:

- [ ] **Mobile (375px - 414px / iPhone & Android)**:
  - Tidak ada scrollbar horizontal yang tidak disengaja di level `window`.
  - Semua input, dropdown, dan tombol terisi penuh (`w-full`) atau tersusun rapi.
  - Sheet/Modal dapat di-scroll dengan lancar dan tombol footer terlihat jelas.
- [ ] **Tablet (768px - 834px / iPad)**:
  - Grid beralih ke 2 kolom.
  - Toolbar tabel dan filter tidak saling menumpuk.
- [ ] **Desktop (1280px+)**:
  - Konten berada di tengah (`max-w-7xl mx-auto`).
  - Grid 3 atau 4 kolom terisi seimbang.
