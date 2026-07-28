# Generator Permission Sync — Spesifikasi Lengkap

## Overview

Generator Permission Sync bertanggung jawab untuk menjaga sinkronisasi antara permission yang didefinisikan di kode (registry) dengan data permission di database. Setelah generate modul CRUD baru, permission baru **belum otomatis ada di database** — perintah `generate:permission sync` yang memastikan konsistensi.

---

## Alur Proses

```
1. Scan Registry
   → Baca common/constants/permission.constants.ts
   → Ekstrak semua permission code (format: module.action)
   ↓
2. Query Database
   → Ambil semua permission yang sudah ada di tabel permissions
   ↓
3. Bandingkan (Diff)
   → Identifikasi permission BARU (ada di kode, belum ada di DB)
   → Identifikasi permission STALE (ada di DB, sudah tidak ada di kode)
   ↓
4. Sinkronisasi
   → INSERT permission baru ke DB
   → NONAKTIFKAN (bukan hapus) permission stale
   → SKIP permission yang sudah ada dan masih aktif
   ↓
5. Report
   → Tampilkan summary: berapa yang ditambah, dinonaktifkan, skip
```

---

## CLI Command

```bash
pnpm generate:permission sync
```

**Output contoh:**
```
🔍 Scanning permission registry...
Found 18 permissions in code.
Found 14 permissions in database.

📊 Sync Report:
  ✅ New:         4 permissions added
     - inventory.view
     - inventory.create
     - inventory.update
     - inventory.delete
  ⚠️  Stale:      0 permissions deactivated
  ⏭️  Unchanged: 14 permissions skipped

✅ Permission sync completed successfully.
```

---

## Implementasi

### File: `tools/generator/permission.generator.ts`

```typescript
import { PrismaClient } from '@prisma/client';
import { getAllPermissions } from '../../common/constants/permission.constants';

interface SyncResult {
  added: string[];
  deactivated: string[];
  unchanged: string[];
}

export async function syncPermissions(): Promise<SyncResult> {
  const prisma = new PrismaClient();
  const result: SyncResult = { added: [], deactivated: [], unchanged: [] };

  try {
    // 1. Scan registry — ambil semua permission dari kode
    const codePermissions = getAllPermissions();

    // 2. Query DB — ambil semua permission yang ada
    const dbPermissions = await prisma.permission.findMany({
      select: { id: true, code: true, isActive: true },
    });

    const dbPermissionCodes = new Set(dbPermissions.map(p => p.code));
    const codePermissionSet = new Set(codePermissions);

    // 3. Cari permission BARU (ada di kode, belum di DB)
    const newPermissions = codePermissions.filter(code => !dbPermissionCodes.has(code));

    // 4. Cari permission STALE (ada di DB, sudah tidak di kode)
    const stalePermissions = dbPermissions.filter(p => !codePermissionSet.has(p.code));

    // 5. INSERT permission baru
    if (newPermissions.length > 0) {
      const data = newPermissions.map(code => {
        const [module, action] = code.split('.');
        return {
          name: `${capitalize(module)} ${capitalize(action)}`,
          code,
          module,
          action,
          isActive: true,
        };
      });

      await prisma.permission.createMany({
        data,
        skipDuplicates: true, // Safety: cegah error jika race condition
      });

      result.added = newPermissions;
    }

    // 6. NONAKTIFKAN permission stale (JANGAN hapus)
    if (stalePermissions.length > 0) {
      const staleIds = stalePermissions.map(p => p.id);
      await prisma.permission.updateMany({
        where: { id: { in: staleIds } },
        data: { isActive: false },
      });

      result.deactivated = stalePermissions.map(p => p.code);
    }

    // 7. Hitung unchanged
    result.unchanged = codePermissions.filter(code =>
      dbPermissionCodes.has(code) && !result.deactivated.includes(code)
    );

    return result;
  } finally {
    await prisma.$disconnect();
  }
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
```

---

## Aturan Penting

### 1. Tidak Pernah Hapus Permission

Permission stale **DINONAKTIFKAN** (`isActive = false`), bukan dihapus. Alasan:
- Relasi `role_permissions` yang sudah ada tidak rusak
- Bisa di-audit: "permission ini pernah ada"
- Bisa di-reactivate jika modul ditambah kembali

### 2. Idempotent

Menjalankan `sync` berulang kali menghasilkan hasil yang sama. Jika semua permission sudah sinkron, output: "0 added, 0 deactivated, N unchanged".

### 3. Tidak Mengganggu Role Assignment

Saat permission dinonaktifkan:
- Relasi `role_permissions` **tidak dihapus** (hanya permission-nya yang `isActive = false`)
- Guard bisa memilih untuk skip permission yang `isActive = false` saat cek
- Atau, guard tetap cek semua permission (aktif atau tidak) — keputusan desain

**Rekomendasi:** Guard hanya cek permission yang `isActive = true`. Permission non-aktif dianggap tidak berlaku.

### 4. Parsing Permission Code

Format permission code: `<module>.<action>`

```typescript
// Parsing
const code = 'product.create';
const [module, action] = code.split('.');
// module = 'product', action = 'create'

// Nama display
const name = `${capitalize(module)} ${capitalize(action)}`;
// name = 'Product Create'
```

---

## Tabel Permission di Database

```sql
CREATE TABLE permissions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(100) NOT NULL UNIQUE,
  module VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Contoh data:**

| id | name | code | module | action | is_active |
|----|------|------|--------|--------|-----------|
| 1 | Product View | product.view | product | view | true |
| 2 | Product Create | product.create | product | create | true |
| 3 | Product Update | product.update | product | update | true |
| 4 | Product Delete | product.delete | product | delete | true |
| 5 | Role View | role.view | role | view | true |
| 6 | Old Feature | old.feature | old | feature | false |

---

## Integrasi dengan CRUD Generator

Setelah `generate:crud` dijalankan, permission registry sudah ter-update. Flow:

```
generate:crud product
  ↓
File modul + DTO + entity ter-generate
  ↓
permission.constants.ts ter-update dengan:
  PRODUCT: {
    VIEW: 'product.view',
    CREATE: 'product.create',
    UPDATE: 'product.update',
    DELETE: 'product.delete',
  }
  ↓
Tapi belum ada di database!
  ↓
generate:permission sync
  ↓
Sekarang permission ada di DB → guard bisa cek → assign ke role bisa dilakukan
```

---

## Seed Initial Permissions

Untuk setup awal (pertama kali), permission sync juga bisa dijalankan sebagai bagian dari seeding:

```typescript
// prisma/seed.ts
import { syncPermissions } from '../src/tools/generator/permission.generator';

async function main() {
  // 1. Sync permissions
  const syncResult = await syncPermissions();
  console.log('Permission sync:', syncResult);

  // 2. Seed default roles
  await seedRoles();

  // 3. Seed admin user
  await seedAdminUser();
}

main();
```
