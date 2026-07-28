# Modul Role & Permission (RBAC) — Spesifikasi Lengkap

## Overview

Sistem RBAC (Role-Based Access Control) menggunakan pola many-to-many:

```
users ↔ user_roles ↔ roles ↔ role_permissions ↔ permissions
```

- Satu user bisa punya banyak role
- Satu role bisa punya banyak permission
- Permission efektif user = gabungan semua permission dari semua role-nya

---

## Struktur Tabel

```
┌─────────┐     ┌────────────┐     ┌───────┐     ┌──────────────────┐     ┌─────────────┐
│  users  │────→│ user_roles │←────│ roles │────→│ role_permissions │←────│ permissions │
└─────────┘     └────────────┘     └───────┘     └──────────────────┘     └─────────────┘
   1:N              N:1               1:N              N:1                     1:N
```

---

## Endpoint RBAC

### 1. CRUD Role

| Method | Endpoint | Permission | Deskripsi |
|--------|----------|------------|-----------|
| GET | `/roles` | `role.view` | List semua role (dengan pagination) |
| GET | `/roles/:id` | `role.view` | Detail role + daftar permission-nya |
| POST | `/roles` | `role.create` | Buat role baru |
| PATCH | `/roles/:id` | `role.update` | Update role |
| DELETE | `/roles/:id` | `role.delete` | Hapus role (cek tidak ada user yang masih pakai) |

**Create Role DTO:**
```typescript
export const CreateRoleSchema = z.object({
  name: z.string().min(2).max(50),
  code: z.string().min(2).max(50).regex(/^[a-z][a-z0-9_]*$/, 'Code must be lowercase alphanumeric with underscores'),
  description: z.string().max(255).optional(),
}).strict();
```

**Update Role DTO:**
```typescript
export const UpdateRoleSchema = CreateRoleSchema.partial().strict();
```

### 2. List Permission

| Method | Endpoint | Permission | Deskripsi |
|--------|----------|------------|-----------|
| GET | `/permissions` | `permission.view` | List semua permission (dengan filter by module) |
| GET | `/permissions/:id` | `permission.view` | Detail permission |

**Catatan:** Permission umumnya read-only dari UI. Permission dibuat/dihapus oleh generator, bukan manual.

### 3. Assign Permission ke Role

| Method | Endpoint | Permission | Deskripsi |
|--------|----------|------------|-----------|
| POST | `/roles/:id/permissions` | `role.assign` | Set permission list untuk role |

```typescript
// DTO
export const AssignPermissionsSchema = z.object({
  permissionIds: z.array(z.number().int().positive()).min(1),
}).strict();
```

**Behavior:**
- Ini adalah operasi **set** (replace), bukan append
- Kirim seluruh daftar permission yang diinginkan untuk role tersebut
- Permission yang tidak ada di list akan di-disconnect
- Implementasi: gunakan `set` di Prisma

```typescript
// Service
async assignPermissions(roleId: number, permissionIds: number[]) {
  // 1. Validasi role exists
  const role = await this.repository.findById(roleId);
  if (!role) throw new NotFoundException('Role not found');

  // 2. Validasi semua permissionIds valid
  const validPermissions = await this.permissionRepository.findByIds(permissionIds);
  if (validPermissions.length !== permissionIds.length) {
    throw new BadRequestException('One or more permission IDs are invalid');
  }

  // 3. Set permissions (replace)
  return this.repository.setPermissions(roleId, permissionIds);
}
```

```typescript
// Repository
async setPermissions(roleId: number, permissionIds: number[]) {
  return this.prisma.role.update({
    where: { id: roleId },
    data: {
      permissions: {
        set: permissionIds.map(id => ({ id })),
      },
    },
    include: { permissions: true },
  });
}
```

### 4. Assign Role ke User

| Method | Endpoint | Permission | Deskripsi |
|--------|----------|------------|-----------|
| POST | `/users/:id/roles` | `user.manage` | Set role list untuk user |

```typescript
// DTO
export const AssignRolesSchema = z.object({
  roleIds: z.array(z.number().int().positive()).min(1),
}).strict();
```

**Behavior:** Sama seperti assign permission — operasi **set** (replace).

---

## Decorator `@Permissions()`

```typescript
// decorators/permissions.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
```

**Pemakaian di Controller:**
```typescript
@Controller('products')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProductController {
  @Get()
  @Permissions('product.view')
  findAll() { ... }

  @Post()
  @Permissions('product.create')
  create(@Body() dto: CreateProductDto) { ... }

  @Patch(':id')
  @Permissions('product.update')
  update(@Param('id') id: number, @Body() dto: UpdateProductDto) { ... }

  @Delete(':id')
  @Permissions('product.delete')
  delete(@Param('id') id: number) { ... }
}
```

---

## PermissionsGuard

```typescript
// guards/permissions.guard.ts
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Ambil permission yang dibutuhkan dari decorator
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // 2. Jika tidak ada decorator permission, default-deny (butuh auth minimal)
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true; // Hanya butuh authenticated, tidak butuh permission spesifik
    }

    // 3. Ambil user dari request (sudah di-set oleh JwtAuthGuard)
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId;

    if (!userId) return false;

    // 4. Query permission efektif user dari DB (real-time)
    const userPermissions = await this.usersService.getEffectivePermissions(userId);

    // 5. Cek apakah user punya SEMUA permission yang dibutuhkan
    return requiredPermissions.every(permission =>
      userPermissions.includes(permission),
    );
  }
}
```

**Catatan:**
- Guard ini query permission dari DB setiap request (real-time)
- Artinya perubahan permission langsung berefek tanpa re-login
- Jika performance jadi issue, bisa di-cache di Redis dengan TTL pendek

---

## Mendapatkan Permission Efektif User

```typescript
// users.service.ts
async getEffectivePermissions(userId: number): Promise<string[]> {
  const user = await this.repository.findWithRolesAndPermissions(userId);
  if (!user) return [];

  // Gabungkan semua permission dari semua role, hilangkan duplikat
  const permissions = new Set<string>();
  for (const role of user.roles) {
    for (const permission of role.permissions) {
      permissions.add(permission.code);
    }
  }

  return Array.from(permissions);
}

// users.repository.ts
async findWithRolesAndPermissions(userId: number) {
  return this.prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          permissions: true,
        },
      },
    },
  });
}
```

---

## Konvensi Penamaan Permission

Format: `<module>.<action>`

| Module | Permissions |
|--------|------------|
| product | `product.view`, `product.create`, `product.update`, `product.delete` |
| category | `category.view`, `category.create`, `category.update`, `category.delete` |
| role | `role.view`, `role.create`, `role.update`, `role.delete`, `role.assign` |
| permission | `permission.view` |
| user | `user.view`, `user.manage` |

**Aturan:**
- Semua lowercase
- Action standar: `view`, `create`, `update`, `delete`
- Action khusus diperbolehkan: `assign`, `manage`, `export`, dll.
- Module name = nama modul (singular)

---

## Permission Registry

Semua permission terdaftar di satu file registry:

```typescript
// common/constants/permission.constants.ts
export const PERMISSIONS = {
  // Auth & User Management
  USER: {
    VIEW: 'user.view',
    MANAGE: 'user.manage',
  },

  // Role Management
  ROLE: {
    VIEW: 'role.view',
    CREATE: 'role.create',
    UPDATE: 'role.update',
    DELETE: 'role.delete',
    ASSIGN: 'role.assign',
  },

  // Permission Management
  PERMISSION: {
    VIEW: 'permission.view',
  },

  // === GENERATED PERMISSIONS (jangan edit manual di bawah ini) ===
  // Generator akan menambahkan entry di sini

  PRODUCT: {
    VIEW: 'product.view',
    CREATE: 'product.create',
    UPDATE: 'product.update',
    DELETE: 'product.delete',
  },
} as const;

// Helper: flatten semua permission ke array string
export function getAllPermissions(): string[] {
  const result: string[] = [];
  for (const module of Object.values(PERMISSIONS)) {
    for (const action of Object.values(module)) {
      result.push(action);
    }
  }
  return result;
}
```

---

## Default Roles (Seed)

```typescript
// seeds/role.seed.ts
const DEFAULT_ROLES = [
  {
    name: 'Super Admin',
    code: 'super_admin',
    description: 'Full access to all features',
    permissions: getAllPermissions(), // semua permission
  },
  {
    name: 'Admin',
    code: 'admin',
    description: 'Administrative access',
    permissions: [
      PERMISSIONS.USER.VIEW,
      PERMISSIONS.USER.MANAGE,
      PERMISSIONS.ROLE.VIEW,
      PERMISSIONS.ROLE.CREATE,
      PERMISSIONS.ROLE.UPDATE,
      PERMISSIONS.ROLE.DELETE,
      PERMISSIONS.ROLE.ASSIGN,
      PERMISSIONS.PERMISSION.VIEW,
    ],
  },
  {
    name: 'Staff',
    code: 'staff',
    description: 'Standard staff access',
    permissions: [
      PERMISSIONS.PRODUCT.VIEW,
      PERMISSIONS.PRODUCT.CREATE,
      PERMISSIONS.PRODUCT.UPDATE,
    ],
  },
  {
    name: 'Viewer',
    code: 'viewer',
    description: 'Read-only access',
    permissions: [
      PERMISSIONS.PRODUCT.VIEW,
    ],
  },
];
```

---

## Error Handling RBAC

| Situasi | HTTP Status | Error Code |
|---------|-------------|------------|
| User tidak authenticated | 401 | `UNAUTHORIZED` |
| User tidak punya permission | 403 | `FORBIDDEN` |
| Role tidak ditemukan | 404 | `NOT_FOUND` |
| Permission ID invalid | 400 | `BAD_REQUEST` |
| Hapus role yang masih dipakai user | 409 | `CONFLICT` |
| Code role sudah ada | 409 | `CONFLICT` |
