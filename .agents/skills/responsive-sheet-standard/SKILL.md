---
name: responsive-sheet-standard
description: Standar migrasi dan implementasi komponen Sheet (Shadcn UI) pengganti Dialog yang responsif dan proporsional untuk proyek Konveksi. Gunakan skill ini setiap kali mengonversi Dialog ke Sheet, atau membuat form/detail modal baru yang membutuhkan layout responsif (slide-over panel) dengan header/footer fixed dan body scrollable.
---

# Standar Implementasi Sheet Responsif & Proporsional (Client Konveksi)

Dokumen ini mendefinisikan standar arsitektur dan panduan penggunaan komponen **Sheet** dari Shadcn UI (`client/src/components/ui/sheet.tsx`) sebagai pengganti `Dialog` di aplikasi frontend Konveksi.

Penggunaan **Sheet** direkomendasikan untuk formulir entri data, detail entitas, filter kompleks, dan panel tindakan agar penggunaan ruang layar lebih efisien dan ramah pengguna di perangkat seluler (mobile) maupun desktop.

---

## 1. Alasan Mengganti Dialog dengan Sheet

1. **Efisiensi Ruang Layar (Screen Real Estate)**:
   - `Dialog` melayang di tengah layar dan sering memotong batas vertikal pada monitor kecil atau perangkat mobile jika form memiliki banyak field.
   - `Sheet` memanfaatkan tinggi vertikal layar secara penuh (`h-full` atau `h-dvh`), memberikan ruang yang lebih luas untuk formulir yang kompleks.
2. **Pengalaman Pengguna Seluler (Mobile UX)**:
   - Pada layar HP/tablet, `Sheet` terasa seperti aplikasi native yang meluncur mulus dari samping (`side="right"`) atau bawah (`side="bottom"`).
3. **Pemisahan Layout Vertikal Proporsional (Fixed Header - Scroll Body - Fixed Footer)**:
   - Header (Judul & Deskripsi) dan Footer (Tombol Batal & Simpan) tetap _fixed_ (selalu terlihat).
   - Area isi form (`form content`) dapat di-scroll secara independen tanpa memicu scrollbar utama pada seluruh halaman web.

---

## 2. Struktur Anatomi Sheet Proporsional

Agar layout `Sheet` proporsional, rapi, dan responsif, ikuti struktur Flexbox 3-Zona di bawah ini:

```
┌─────────────────────────────────────────┐
│ SheetHeader (Fixed, Top Border/Padding) │
├─────────────────────────────────────────┤
│                                         │
│ ScrollArea / Form Content (Scrollable)  │
│ - Input Fields                          │
│ - Select / Checkbox / Switch            │
│ - Custom Components                     │
│                                         │
├─────────────────────────────────────────┤
│ SheetFooter (Fixed, Bottom Border/Pad)  │
└─────────────────────────────────────────┘
```

### Template Komponen Standar

```tsx
"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area"; // atau div overflow-y-auto

interface FeatureSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeatureSheet({ open, onOpenChange }: FeatureSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0 lg:max-w-xl"
      >
        {/* ZONA 1: FIXED HEADER */}
        <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
          <SheetTitle className="text-lg font-bold flex items-center gap-2">
            Judul Panel Sheet
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Deskripsi singkat atau instruksi pengisian form di sini.
          </SheetDescription>
        </SheetHeader>

        {/* ZONA 2: SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Isi Konten Form / Detail di sini */}
        </div>

        {/* ZONA 3: FIXED FOOTER */}
        <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit">Simpan Perubahan</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

---

## 3. Panduan Responsivitas Ukuran Lebar Sheet

Sesuaikan `className` pada `SheetContent` dengan kompleksitas konten yang ditampilkan:

| Tipe Form / Konten                                 | Kelas Responsif `SheetContent`     | Deskripsi Ukuran                                           |
| :------------------------------------------------- | :--------------------------------- | :--------------------------------------------------------- |
| **Simple Form / Filter** (1 Kolom)                 | `w-full sm:max-w-md`               | Lebar standar 448px di desktop, full di mobile.            |
| **Standard Form** (Form User, Product, Role)       | `w-full sm:max-w-lg md:max-w-xl`   | Lebar 576px - 672px di desktop, nyaman untuk form 2 kolom. |
| **Complex Form** (Master Bahan Baku, Pesanan, POS) | `w-full sm:max-w-xl lg:max-w-2xl`  | Lebar hingga 672px - 768px di desktop.                     |
| **Full Detail Preview** (Invoice / PDF Viewer)     | `w-full sm:max-w-2xl lg:max-w-4xl` | Panel luas di desktop untuk pratinjau dokumen.             |

---

## 4. Panduan Migrasi Komprehensif (Dialog ke Sheet)

Saat mengubah komponen `Dialog` menjadi `Sheet`, ikuti langkah-langkah berikut:

### Langkah 1: Ubah Import Component

**Sebelum (Dialog):**

```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
```

**Sesudah (Sheet):**

```tsx
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
```

### Langkah 2: Bungkus Form di Luar atau Di Dalam Flex Container

Jika menggunakan `react-hook-form` dengan handler `handleSubmit(onSubmit)`, pastikan `<form>` membungkus Flexbox vertical agar tombol di `SheetFooter` dapat bertipe `type="submit"` secara alami.

```tsx
<Sheet open={open} onOpenChange={onOpenChange}>
  <SheetContent
    side="right"
    className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0"
  >
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col h-full w-full"
    >
      {/* Header */}
      <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
        <SheetTitle>{isEditing ? "Edit Data" : "Tambah Data Baru"}</SheetTitle>
        <SheetDescription>Isi parameter di bawah ini.</SheetDescription>
      </SheetHeader>

      {/* Body Area (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">{/* Inputs */}</div>

      {/* Footer (Fixed) */}
      <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
        >
          Batal
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
          Simpan
        </Button>
      </SheetFooter>
    </form>
  </SheetContent>
</Sheet>
```

---

## 5. Aturan Wajib (`Rules & Standards`)

1. **Gunakan `p-0 gap-0 flex flex-col h-full` pada `SheetContent`**:
   Wajib mereset padding default `SheetContent` agar `SheetHeader` dan `SheetFooter` bisa menempel penuh di tepi kanan, kiri, atas, dan bawah panel dengan `border-b` dan `border-t` yang konsisten.
2. **Shrink-0 pada Header dan Footer**:
   Berikan utilitas `shrink-0` pada `SheetHeader` dan `SheetFooter` agar tingginya tidak menyusut ketika isi body form sangat panjang.
3. **Flex-1 Overflow-Y-Auto pada Body**:
   Berikan `flex-1 overflow-y-auto p-4` pada pembungkus isi form agar scrollbar terisolasi di area tengah saja.
4. **Tombol Mobile-Friendly di Footer**:
   Gunakan `flex-col-reverse sm:flex-row gap-2` pada `SheetFooter` agar pada layar HP tombol "Batal" berada di bawah tombol utama ("Simpan") dan mudah ditekan ibu jari.
5. **Penanganan Focus & Touch Target**:
   Semua input dan tombol di dalam Sheet harus memiliki tinggi minimal `h-10` (40px) agar ramah sentuhan (touch-friendly) saat diakses melalui perangkat HP.
