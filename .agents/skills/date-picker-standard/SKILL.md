---
name: date-picker-standard
description: Standar workflow dan implementasi reusable DatePicker komprehensif berbasis Shadcn UI untuk proyek Konveksi dengan dukungan berbagai mode pilihan tanggal (tanggal standar, tanggal & waktu, bulan/tahun saja, tahun saja, dan rentang tanggal). Gunakan skill ini setiap kali membuat atau memperbarui formulir, filter, atau entri tanggal di seluruh aplikasi client.
---

# Standar Implementasi Multi-Mode DatePicker Shadcn UI (Client Konveksi)

Dokumen ini mendefinisikan standar arsitektur, API props, dan panduan penggunaan komponen **DatePicker** berbasis Shadcn UI (`client/src/components/ui/date-picker.tsx`) di aplikasi client Konveksi.

Komponen **DatePicker** ini menggantikan tag HTML standar `<input type="date">` / `<input type="datetime-local">` maupun pemilih tanggal ad-hoc, memberikan tampilan UI/UX yang modern, konsisten, responsif, dan natively terintegrasi dengan `react-hook-form` serta format data ISO / string backend NestJS.

---

## 1. Keunggulan & Mode Pilihan DatePicker

1. **Fleksibilitas Mode Input**:
   - `mode="date"`: Pilihan tanggal tunggal standar (Default, format output `YYYY-MM-DD`).
   - `mode="datetime"`: Pilihan tanggal dan jam/menit (format output `YYYY-MM-DDTHH:mm`).
   - `mode="month"`: Pilihan bulan & tahun saja (format output `YYYY-MM`).
   - `mode="year"`: Pilihan tahun saja (format output `YYYY`).
   - `mode="range"`: Pilihan rentang tanggal (`DateRange` `{ from, to }`).

2. **Format Bulan Lengkap (Tanpa Singkatan)**:
   - Nama bulan dan hari ditampilkan secara utuh dalam Bahasa Indonesia (contoh: `"21 Agustus 2026"`, `"Agustus 2026"`).

3. **Interaksi Header Minimalis & Responsif (100% Working Click)**:
   - Teks **"Agustus"** dan **"2026"** dipisah menjadi dua elemen interaktif minimalis tanpa background atau chevron ekstra.
   - Klik **"Agustus"** untuk langsung memilih Bulan, klik **"2026"** untuk langsung memilih Tahun.
   - Dilengkapi transisi `hover:text-primary` yang sangat responsif dan dapat di-klik 100% tanpa hambatan elemen overlay.

4. **Dukungan Tipe Nilai Seamless**:
   - Menerima `value` berupa `string` (`"2026-08-07"`), ISO string, `Date` object, `number` (tahun), atau `DateRange` object.
   - Mengembalikan output terformat secara otomatis melalui callback `onChange(val)`.

---

## 2. API Contract & Specification

```typescript
export type DatePickerMode = "date" | "datetime" | "month" | "year" | "range";

export interface DatePickerProps {
  mode?: DatePickerMode; // default: "date"
  value?: Date | string | number | DateRange | null;
  onChange?: (value: any) => void;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean; // default: true
  className?: string;
  id?: string;
  formatPattern?: string; // default: "dd MMMM yyyy"
  minYear?: number; // default: 1970
  maxYear?: number; // default: 2050
}
```

---

## 3. Contoh Penggunaan

### A. Penggunaan Standar dengan `react-hook-form` (`Controller`)

```tsx
import { Controller } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

<Controller
  control={form.control}
  name="paidAt"
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="pay-date" className="font-semibold text-xs">
        Tanggal Pembayaran
      </FieldLabel>
      <DatePicker
        id="pay-date"
        mode="date"
        value={field.value}
        onChange={field.onChange}
      />
      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
    </Field>
  )}
/>
```

---

## 4. Best Practices & Catatan Penting

1. **Aksesibilitas Label**:
   - Hubungkan prop `id` dengan `<FieldLabel htmlFor="...">`.
2. **Posisi Popover**:
   - Menggunakan Shadcn UI `Popover` dengan posisi `align="start"` yang proporsional sehingga selalu berada di atas layar tanpa scrollbar meluber.
