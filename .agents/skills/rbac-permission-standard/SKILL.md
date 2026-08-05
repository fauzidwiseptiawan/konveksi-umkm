---
name: rbac-permission-standard
description: Standar pengelolaan RBAC (Role-Based Access Control) dan perlindungan halaman/endpoint di proyek Konveksi. Gunakan skill ini setiap kali membuat modul baru, menambahkan permission baru, membatasi akses menu sidebar, memproteksi endpoint NestJS dengan `@Permissions()`, atau mengamankan rute frontend dari akses langsung via URL.
---

# Standar Arsitektur & Implementasi RBAC & Permission (Konveksi)

Dokumen ini mendefinisikan standar **Role-Based Access Control (RBAC)** dan tata cara pengamanan rute (halaman & API) untuk proyek Konveksi.

---

## 1. Konvensi Penamaan Permission (`<module>.<action>`)

Setiap permission wajib menggunakan format string `<module>.<action>` yang konsisten di backend NestJS dan frontend Next.js:

- Format: `module.action` (contoh: `calendar.view`, `calendar.create`, `calendar.update`, `calendar.delete`).
- Modul Baru (misal: Ringkasan & Operasional):
  - `dashboard.view`, `dashboard.create`, `dashboard.update`
  - `chat.view`, `chat.create`, `chat.update`
  - `calendar.view`, `calendar.create`, `calendar.update`
  - `kanban.view`, `kanban.create`, `kanban.update`

---

## 2. Implementasi Backend (`NestJS`)

### Step A: Daftarkan di `permission.constants.ts`
Lokasi: `service/src/common/constants/permission.constants.ts`
```typescript
export const PERMISSIONS = {
  CALENDAR: {
    VIEW: "calendar.view",
    CREATE: "calendar.create",
    UPDATE: "calendar.update",
  },
  // ...
};
```

### Step B: Tambahkan di Database Seed
Lokasi: `service/prisma/seeds/01-permissions-roles-users.seed.ts`
```typescript
{ name: "View Production Calendar", code: "calendar.view", module: "calendar", action: "view" },
{ name: "Create Calendar Schedule", code: "calendar.create", module: "calendar", action: "create" },
{ name: "Update Calendar Schedule", code: "calendar.update", module: "calendar", action: "update" },
```
Jalankan `npm run prisma:seed` untuk memperbarui database.

### Step C: Proteksi Controller Endpoint
Lokasi: `service/src/modules/[feature]/[feature].controller.ts`
```typescript
@Controller("calendar")
@UseGuards(PermissionsGuard)
export class CalendarController {
  @Get()
  @Permissions(PERMISSIONS.CALENDAR.VIEW)
  async findAll() { ... }
}
```

---

## 3. Implementasi Frontend (`Next.js Client`)

### Step A: Daftarkan Permission di Sidebar Navigation
Lokasi: `client/src/navigation/sidebar/sidebar-items.ts`
```typescript
{
  id: "calendar",
  title: "Jadwal & Kalender Produksi",
  url: "/dashboard/calendar",
  icon: Calendar,
  permission: "calendar.view",
}
```

### Step B: Pemetaan di Role Management Sheet
Lokasi: `client/src/app/(main)/dashboard/roles/_components/role-sheet.tsx`
Tambahkan modul baru ke `MODULE_ICONS` dan `MODULE_LABELS` agar Super Admin dapat mengelola wewenangnya melalui GUI modal Role.

### Step C: Proteksi Rute Langsung via URL (`DashboardPermissionGuard`)
Lokasi: `client/src/components/permission-guard.tsx`
Seluruh rute pada `/dashboard/*` dilindungi secara otomatis oleh `DashboardPermissionGuard` dalam `DashboardAuthWrapper`.
- Jika user mengetik URL langsung di address bar tanpa memiliki permission (misal `/dashboard/calendar`), sistem akan mendeteksi permission yang dibutuhkan dari `sidebar-items.ts` dan menampilkan halaman **403 Unauthorized Access** tanpa mengeksekusi request data internal.

---

## 4. Checklist Verifikasi RBAC

- [ ] Permission tercatat di `permission.constants.ts` backend.
- [ ] Database seed diperbarui dan berhasil di-seed (`npm run prisma:seed`).
- [ ] Controller NestJS dilindungi dengan `@UseGuards(PermissionsGuard)` dan `@Permissions(...)`.
- [ ] Menu Sidebar frontend dikonfigurasi dengan properti `permission`.
- [ ] Modul dapat dicentang/diatur di modal `RoleSheet` admin.
- [ ] Percobaan akses langsung via pengetikan URL browser diblokir dengan tampilan 403 Unauthorized jika user tidak memiliki hak akses.
