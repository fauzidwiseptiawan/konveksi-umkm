# Arsitektur & Struktur Folder

## Pola Arsitektur

**Modular Monolith + Clean Architecture ringan.**

Setiap request melewati 4 layer secara berurutan:

```
Request
  ↓
Controller (Presentation Layer)
  → Menerima HTTP request, validasi input (Zod), memanggil service
  → TIDAK boleh mengandung business logic
  → TIDAK boleh memanggil Prisma langsung
  ↓
Service (Application Layer)
  → Berisi use case / business logic
  → Orchestration: memanggil satu atau lebih repository
  → Boleh memanggil service lain (cross-module)
  ↓
Repository (Infrastructure Layer)
  → Berisi query Prisma
  → Satu repository per entity utama
  → HANYA berisi data access, TIDAK boleh ada business logic
  ↓
Domain (Entity, Constant, Business Rule)
  → Entity types/interfaces
  → Permission constants
  → Value objects (jika ada)
```

### Aturan Dependency Direction

```
Controller → Service → Repository
                    → Domain
```

- Controller **bergantung pada** Service (TIDAK sebaliknya)
- Service **bergantung pada** Repository dan Domain
- Repository **bergantung pada** Prisma dan Domain
- **Tidak ada circular dependency** antar layer

### Aturan Tiap Layer

| Layer | Boleh | Tidak Boleh |
|-------|-------|-------------|
| Controller | Memanggil service, validasi DTO, set HTTP status, attach decorator | Memanggil Prisma, business logic, memanggil repository |
| Service | Business logic, memanggil repository, throw business exception | Memanggil Prisma langsung, mengakses request/response object |
| Repository | Query Prisma, return data | Business logic, throw HTTP exception |
| Domain | Define types, constants | Import dari layer manapun |

---

## Struktur Folder Lengkap

```
project-root/
├── .env                          # Environment variables
├── .env.example                  # Template env
├── prisma/
│   ├── schema.prisma             # Prisma schema definition
│   ├── migrations/               # Database migrations
│   └── seed.ts                   # Database seeder
├── schemas/                      # Metadata schema untuk generator
│   └── product.schema.json       # Contoh schema
├── src/
│   ├── main.ts                   # Entry point, bootstrap
│   ├── app.module.ts             # Root module
│   ├── common/                   # Shared utilities
│   │   ├── constants/
│   │   │   └── permission.constants.ts   # Registry semua permission
│   │   ├── decorators/
│   │   │   ├── permissions.decorator.ts  # @Permissions() decorator
│   │   │   └── current-user.decorator.ts # @CurrentUser() decorator
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts         # Authentication guard
│   │   │   └── permissions.guard.ts      # Authorization guard
│   │   ├── interceptors/
│   │   │   ├── response.interceptor.ts   # Response wrapper
│   │   │   └── logging.interceptor.ts    # Request logging
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts  # Global exception handler
│   │   ├── pipes/
│   │   │   └── zod-validation.pipe.ts    # Zod validation pipe
│   │   ├── dto/
│   │   │   └── pagination.schema.ts      # Shared pagination DTO
│   │   └── interfaces/
│   │       └── response.interface.ts     # Response type definitions
│   ├── config/
│   │   ├── config.module.ts
│   │   ├── app.config.ts                 # App config (port, cors, etc.)
│   │   ├── database.config.ts            # Database config
│   │   ├── jwt.config.ts                 # JWT config (secrets, expiry)
│   │   └── mail.config.ts               # Email config
│   ├── database/
│   │   ├── prisma.module.ts
│   │   ├── prisma.service.ts             # PrismaService (extends PrismaClient)
│   │   └── seeds/
│   │       ├── seed.ts                   # Main seeder
│   │       ├── role.seed.ts              # Seed default roles
│   │       └── permission.seed.ts        # Seed permissions
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── dto/
│   │   │   │   ├── register.schema.ts
│   │   │   │   ├── login.schema.ts
│   │   │   │   ├── refresh-token.schema.ts
│   │   │   │   ├── forgot-password.schema.ts
│   │   │   │   ├── reset-password.schema.ts
│   │   │   │   └── change-password.schema.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── jwt-refresh.strategy.ts
│   │   │   └── guards/
│   │   │       ├── jwt-auth.guard.ts
│   │   │       └── jwt-refresh.guard.ts
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── users.repository.ts
│   │   │   └── entities/
│   │   │       └── user.entity.ts
│   │   ├── roles/
│   │   │   ├── roles.module.ts
│   │   │   ├── roles.controller.ts
│   │   │   ├── roles.service.ts
│   │   │   ├── roles.repository.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-role.schema.ts
│   │   │   │   └── update-role.schema.ts
│   │   │   └── entities/
│   │   │       └── role.entity.ts
│   │   ├── permissions/
│   │   │   ├── permissions.module.ts
│   │   │   ├── permissions.controller.ts
│   │   │   ├── permissions.service.ts
│   │   │   ├── permissions.repository.ts
│   │   │   └── entities/
│   │   │       └── permission.entity.ts
│   │   └── master/                       # <-- Folder untuk modul hasil generator
│   │       └── product/                  # Contoh hasil generate
│   │           ├── product.module.ts
│   │           ├── product.controller.ts
│   │           ├── product.service.ts
│   │           ├── product.repository.ts
│   │           ├── dto/
│   │           │   ├── create-product.schema.ts
│   │           │   ├── update-product.schema.ts
│   │           │   └── query-product.schema.ts
│   │           └── entities/
│   │               └── product.entity.ts
│   └── tools/
│       └── generator/
│           ├── crud.generator.ts         # CRUD generator logic
│           ├── permission.generator.ts   # Permission sync logic
│           └── templates/                # Handlebars/ts-morph templates
│               ├── module.hbs
│               ├── controller.hbs
│               ├── service.hbs
│               ├── repository.hbs
│               ├── create-dto.hbs
│               ├── update-dto.hbs
│               ├── query-dto.hbs
│               └── entity.hbs
├── test/
│   ├── app.e2e-spec.ts
│   └── auth/
│       └── auth.e2e-spec.ts
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── nest-cli.json
├── .prettierrc
├── .eslintrc.js
└── docker-compose.yml                    # PostgreSQL + Redis (opsional)
```

---

## Konvensi Penamaan File

| Tipe File | Pattern | Contoh |
|-----------|---------|--------|
| Module | `<name>.module.ts` | `product.module.ts` |
| Controller | `<name>.controller.ts` | `product.controller.ts` |
| Service | `<name>.service.ts` | `product.service.ts` |
| Repository | `<name>.repository.ts` | `product.repository.ts` |
| Create DTO | `dto/create-<name>.schema.ts` | `dto/create-product.schema.ts` |
| Update DTO | `dto/update-<name>.schema.ts` | `dto/update-product.schema.ts` |
| Query DTO | `dto/query-<name>.schema.ts` | `dto/query-product.schema.ts` |
| Entity | `entities/<name>.entity.ts` | `entities/product.entity.ts` |
| Guard | `guards/<name>.guard.ts` | `guards/permissions.guard.ts` |
| Decorator | `decorators/<name>.decorator.ts` | `decorators/permissions.decorator.ts` |
| Swagger Decorator | `<name>.swagger.ts` | `auth.swagger.ts` |
| Strategy | `strategies/<name>.strategy.ts` | `strategies/jwt.strategy.ts` |
| Interceptor | `interceptors/<name>.interceptor.ts` | `interceptors/response.interceptor.ts` |
| Filter | `filters/<name>.filter.ts` | `filters/http-exception.filter.ts` |
| Seed | `seeds/<name>.seed.ts` | `seeds/role.seed.ts` |
| Schema metadata | `schemas/<name>.schema.json` | `schemas/product.schema.json` |
| Template | `templates/<name>.hbs` | `templates/controller.hbs` |

---

## Format Response Standar

Semua API response harus menggunakan wrapper konsisten:

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Resource created successfully",
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### Implementasi ResponseInterceptor

```typescript
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data: data?.data ?? data,
        message: data?.message ?? 'Success',
        meta: data?.meta ?? undefined,
      })),
    );
  }
}
```

---

## Module Registration Pattern

Setiap modul baru harus didaftarkan di `app.module.ts`:

```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    // Master modules (hasil generator)
    ProductModule,
  ],
})
export class AppModule {}
```

Generator bisa memilih salah satu:
1. **Auto-import** — generator menambahkan import ke `app.module.ts` secara otomatis
2. **Manual** — developer menambahkan sendiri setelah generate (lebih aman untuk v1)
