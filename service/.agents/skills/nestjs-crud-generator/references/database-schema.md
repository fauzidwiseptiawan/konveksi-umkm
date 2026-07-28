# Database Schema — Prisma Schema Lengkap

## Overview

Seluruh skema database didefinisikan di `prisma/schema.prisma`. Terdiri dari:
1. **Tabel inti** — users, roles, permissions, dan tabel pivot/token
2. **Tabel contoh** — product beserta relasi (category, tags, images) sebagai validasi desain generator

---

## Prisma Schema Lengkap

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================================
// CORE: Users & Authentication
// ============================================================

model User {
  id              Int       @id @default(autoincrement())
  name            String    @db.VarChar(100)
  email           String    @unique @db.VarChar(255)
  passwordHash    String    @map("password_hash")
  emailVerifiedAt DateTime? @map("email_verified_at")
  isActive        Boolean   @default(true) @map("is_active")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  roles                   Role[]                   @relation("UserRoles")
  refreshTokens           RefreshToken[]
  emailVerificationTokens EmailVerificationToken[]
  passwordResetTokens     PasswordResetToken[]
  auditLogs               AuditLog[]

  @@map("users")
}

// ============================================================
// CORE: Roles & Permissions (RBAC)
// ============================================================

model Role {
  id          Int     @id @default(autoincrement())
  name        String  @db.VarChar(50)
  code        String  @unique @db.VarChar(50)
  description String? @db.VarChar(255)
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  // Relations
  users       User[]       @relation("UserRoles")
  permissions Permission[] @relation("RolePermissions")

  @@map("roles")
}

model Permission {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(100)
  code      String   @unique @db.VarChar(100)
  module    String   @db.VarChar(50)
  action    String   @db.VarChar(50)
  isActive  Boolean  @default(true) @map("is_active")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  roles Role[] @relation("RolePermissions")

  @@map("permissions")
}

// ============================================================
// CORE: Authentication Tokens
// ============================================================

model RefreshToken {
  id        Int       @id @default(autoincrement())
  userId    Int       @map("user_id")
  tokenHash String    @map("token_hash") @db.VarChar(255)
  expiresAt DateTime  @map("expires_at")
  revokedAt DateTime? @map("revoked_at")
  createdAt DateTime  @default(now()) @map("created_at")

  // Relations
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([tokenHash])
  @@index([userId])
  @@map("refresh_tokens")
}

model EmailVerificationToken {
  id        Int       @id @default(autoincrement())
  userId    Int       @map("user_id")
  tokenHash String    @map("token_hash") @db.VarChar(255)
  expiresAt DateTime  @map("expires_at")
  usedAt    DateTime? @map("used_at")
  createdAt DateTime  @default(now()) @map("created_at")

  // Relations
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([tokenHash])
  @@index([userId])
  @@map("email_verification_tokens")
}

model PasswordResetToken {
  id        Int       @id @default(autoincrement())
  userId    Int       @map("user_id")
  tokenHash String    @map("token_hash") @db.VarChar(255)
  expiresAt DateTime  @map("expires_at")
  usedAt    DateTime? @map("used_at")
  createdAt DateTime  @default(now()) @map("created_at")

  // Relations
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([tokenHash])
  @@index([userId])
  @@map("password_reset_tokens")
}

// ============================================================
// CORE: Audit Log (Opsional v1.1)
// ============================================================

model AuditLog {
  id        Int      @id @default(autoincrement())
  userId    Int?     @map("user_id")
  action    String   @db.VarChar(50)
  module    String   @db.VarChar(50)
  entityId  Int?     @map("entity_id")
  metadata  Json?    // Ringkasan before/after jika diperlukan
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  user User? @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([module, action])
  @@map("audit_logs")
}

// ============================================================
// EXAMPLE: Product Module (Validasi Desain Generator)
// ============================================================

model Category {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(100)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  products Product[]

  @@map("categories")
}

model Product {
  id         Int            @id @default(autoincrement())
  name       String         @db.VarChar(200)
  sku        String         @unique @db.VarChar(50)
  price      Float
  status     ProductStatus  @default(active)
  categoryId Int            @map("category_id")
  deletedAt  DateTime?      @map("deleted_at")
  createdAt  DateTime       @default(now()) @map("created_at")
  updatedAt  DateTime       @updatedAt @map("updated_at")

  // Relations
  category Category       @relation(fields: [categoryId], references: [id])
  tags     Tag[]          @relation("ProductTags")
  images   ProductImage[]

  @@index([categoryId])
  @@index([status])
  @@index([deletedAt])
  @@map("products")
}

enum ProductStatus {
  active
  inactive
}

model Tag {
  id        Int      @id @default(autoincrement())
  name      String   @unique @db.VarChar(50)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  products Product[] @relation("ProductTags")

  @@map("tags")
}

model ProductImage {
  id        Int      @id @default(autoincrement())
  productId Int      @map("product_id")
  url       String   @db.VarChar(500)
  alt       String?  @db.VarChar(200)
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
  @@map("product_images")
}
```

---

## Catatan Desain

### Many-to-Many dengan Implicit Join Table

Prisma mendukung dua cara many-to-many:

1. **Implicit** — `@relation("ProductTags")` tanpa model pivot eksplisit. Prisma otomatis buat tabel `_ProductTags`.
2. **Explicit** — buat model `ProductTag` sendiri dengan `productId` + `tagId`.

**Rekomendasi v1:** Gunakan **implicit** untuk kesederhanaan. Jika nantinya butuh field tambahan di pivot (misal `addedAt`, `sortOrder`), baru migrasi ke explicit.

### Konvensi `@@map`

- Semua model menggunakan `@@map("table_name")` untuk menjaga nama tabel sesuai konvensi SQL (snake_case, plural)
- Semua field menggunakan `@map("column_name")` untuk kolom yang namanya berbeda dari camelCase Prisma

### Index Strategy

- **Foreign key** — selalu diindex (`@@index([foreignKeyField])`)
- **Unique constraint** — otomatis ter-index
- **Sering di-filter** — tambahkan index (misal `status`, `deletedAt`)
- **Token hash** — di-index untuk lookup cepat saat validasi

### Soft Delete Pattern

Model yang mendukung soft delete:
- Memiliki field `deletedAt DateTime?`
- Query default selalu filter `deletedAt: null`
- Delete = set `deletedAt = new Date()`
- Restore = set `deletedAt = null`

---

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/generator_crud?schema=public"
```

---

## Migration Commands

```bash
# Buat migration baru
pnpm prisma migrate dev --name <migration_name>

# Apply migration ke database
pnpm prisma migrate deploy

# Reset database (development only)
pnpm prisma migrate reset

# Generate Prisma client
pnpm prisma generate

# Buka Prisma Studio (GUI)
pnpm prisma studio

# Seed database
pnpm prisma db seed
```

---

## Seed Script

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { syncPermissions } from '../src/tools/generator/permission.generator';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Sync permissions
  const syncResult = await syncPermissions();
  console.log(`✅ Permissions synced: ${syncResult.added.length} added`);

  // 2. Create default roles
  const allPermissions = await prisma.permission.findMany({
    where: { isActive: true },
  });

  const superAdminRole = await prisma.role.upsert({
    where: { code: 'super_admin' },
    update: {},
    create: {
      name: 'Super Admin',
      code: 'super_admin',
      description: 'Full access to all features',
      permissions: {
        connect: allPermissions.map(p => ({ id: p.id })),
      },
    },
  });
  console.log(`✅ Role created: ${superAdminRole.name}`);

  // 3. Create admin user
  const adminPassword = await argon2.hash('Admin123!');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@example.com',
      passwordHash: adminPassword,
      emailVerifiedAt: new Date(),
      isActive: true,
      roles: {
        connect: [{ id: superAdminRole.id }],
      },
    },
  });
  console.log(`✅ Admin user created: ${adminUser.email}`);

  console.log('🌱 Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```
