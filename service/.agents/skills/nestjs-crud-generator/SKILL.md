---
name: NestJS CRUD Generator System
description: |
  Panduan komprehensif untuk membangun backend starter kit + generator CLI berbasis NestJS.
  Mencakup: (1) Generator CRUD master data dari metadata schema dengan dukungan relasi
  many-to-one, many-to-many, one-to-many dan kontrol visibilitas relasi per endpoint,
  (2) Sistem Role & Permission (RBAC) dengan guard + decorator berbasis permission,
  (3) Modul autentikasi lengkap (register, verify email, login, refresh token rotating,
  logout, forgot/reset/change password, profile). Tech stack: NestJS, Prisma, PostgreSQL,
  Zod, JWT, argon2, Swagger. Arsitektur: Modular Monolith + Clean Architecture ringan.
---

# NestJS CRUD Generator System — Panduan Implementasi Komprehensif

Skill ini adalah panduan utama untuk membangun project **Generator Master CRUD + Role/Permission (RBAC) + Autentikasi** berbasis NestJS. Seluruh instruksi disusun agar implementasi konsisten, aman, dan tanpa ambiguitas.

> **Referensi PRD:** `PRD-Generator-CRUD-RBAC-Auth.md` di root project.

---

## 1. Prinsip Arsitektur

**Pola:** Modular Monolith + Clean Architecture ringan.

```
Request → Controller (Presentation)
        → Service (Application: use case, orchestration)
        → Repository (Infrastructure: Prisma query)
        → Domain (Entity, Permission constant, Business rule)
```

### Aturan Wajib

1. **Controller TIDAK boleh** langsung memanggil Prisma — selalu lewat Service → Repository.
2. **Authentication dan Authorization** dipisah tegas — JANGAN campur dalam satu guard/logic.
3. **Permission check** dilakukan di layer Guard (metadata route via decorator), bukan di dalam service.
4. **Dependency direction:** Controller → Service → Repository. Tidak boleh sebaliknya.
5. **Setiap modul** memiliki folder sendiri dengan file: `module.ts`, `controller.ts`, `service.ts`, `repository.ts`, `dto/`, `entities/`.
6. **Swagger decorators** dipisah dari controller menggunakan file `*.swagger.ts` dan fungsi helper `applyDecorators()` untuk menjaga controller tetap bersih dan fokus pada routing/handling request.
7. **Upload dan Pengelolaan Berkas** menggunakan driver `memoryStorage()` dari Multer untuk mengunggah file langsung ke RAM sebagai buffer. Verifikasi jenis berkas dilakukan menggunakan `FileTypeValidator` bawaan NestJS (magic numbers diaktifkan). Pemrosesan, resize (misal maks 800px), dan kompresi gambar (kualitas 80%, format modern WebP) didelegasikan secara asinkron ke utility `StorageUtil` dengan bantuan library `sharp`. Untuk berkas non-gambar disimpan tanpa kompresi dengan extension aslinya. Detail lengkap penanganan file dapat dibaca di [`references/file-upload.md`](file:///Users/rezkikarmila/fauzi/programing/admin-genrator-crud/.agents/skills/nestjs-crud-generator/references/file-upload.md).

> 📖 Detail lengkap: baca `references/architecture.md`

---

## 2. Tech Stack & Keputusan Final (v1)

| Area | Keputusan | Catatan |
|------|-----------|---------|
| Framework | NestJS | — |
| ORM | Prisma | — |
| Database | **PostgreSQL** | Final, tidak berubah |
| Validasi | **Zod** + `nestjs-zod` | Bukan class-validator |
| Auth token | JWT access (±15 min) + refresh token rotating (±7 hari) | — |
| Token client | HTTP-only secure cookie | Bukan localStorage |
| Password hashing | **argon2** | Bukan bcrypt |
| Package manager | **pnpm** | — |
| Template generator | Handlebars atau ts-morph | Pilih salah satu |
| Testing | Jest + Supertest | — |
| API docs | Swagger/OpenAPI | Via `nestjs-zod` |
| Cache/rate-limit | Redis (opsional) | Untuk blacklist & rate limit |

### Konvensi Penamaan

- **File:** kebab-case (`create-product.schema.ts`, `product.service.ts`)
- **Class:** PascalCase (`ProductService`, `CreateProductSchema`)
- **Variable/function:** camelCase (`findById`, `accessToken`)
- **Permission code:** `<module>.<action>` (`product.view`, `role.assign`)
- **Tabel DB:** snake_case plural (`products`, `user_roles`, `refresh_tokens`)
- **Kolom DB:** snake_case (`email_verified_at`, `token_hash`)

---

## 3. Implementasi Per Fase

### Fase 1 — Project Setup (Minggu 1)

**Goal:** NestJS project berjalan dengan Prisma 7, PostgreSQL, dan infrastruktur dasar (Config, Interceptors, Filters, Pipes, Logging).

> 📖 **Panduan Detail & Kode Lengkap Fase 1:** Baca [`references/phase1-setup-guide.md`](file:///Users/rezkikarmila/fauzi/programing/genrator-crud/.agents/skills/nestjs-crud-generator/references/phase1-setup-guide.md)

**Ringkasan Langkah-langkah:**

1. **Inisialisasi project NestJS & Tools:**
   - Inisialisasi CLI: `npx @nestjs/cli new starter --package-manager pnpm`
   - Dependensi utama: `@nestjs/config`, `@nestjs/swagger`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `zod`, `nestjs-zod`, `cookie-parser`.
2. **Setup Prisma 7 & PostgreSQL:**
   - Konfigurasi `prisma.config.ts` & `prisma/schema.prisma`
   - Setup `PrismaService` global dengan `@prisma/adapter-pg` & `pg.Pool`
3. **Setup Environment Config Validation:**
   - `EnvSchema` & `validateEnv` menggunakan Zod untuk *fail-fast env check* di `src/config/env.schema.ts`
4. **Buat Infrastruktur Common Reusable (`src/common/`):**
   - `ResponseInterceptor` — wrapper response standar `{ success: true, data, message, meta }`
   - `HttpExceptionFilter` — filter exception global yang menghandle NestJS `HttpException` dan `ZodValidationException` menjadi response error standar `{ success: false, statusCode, code, message, details, timestamp, path }`
   - `ZodValidationPipe` — pipe validasi berbasis Zod via `nestjs-zod`
   - `LoggingInterceptor` — logger durasi dan status HTTP request
5. **App Wiring & Entrypoint:**
   - Registrasi global interceptors, filters, dan pipe di `src/app.module.ts`
   - Pengaturan global prefix `api/v1`, `cookieParser()`, CORS, dan Swagger OpenAPI + `patchNestJsSwagger()` di `src/main.ts`.

> 📖 Detail schema database: baca [`references/database-schema.md`](file:///Users/rezkikarmila/fauzi/programing/genrator-crud/.agents/skills/nestjs-crud-generator/references/database-schema.md)

**Output Fase 1:**
- Project NestJS berjalan lancar dengan `pnpm start:dev`
- Prisma 7 client ter-generate dan siap migrasi
- Response wrapper, Zod error handler, & logger berfungsi secara otomatis pada seluruh endpoint

---

### Fase 2 — Modul Autentikasi (Minggu 2)

**Goal:** Auth flow lengkap dari register sampai profile.

**Langkah-langkah:**

1. **Buat modul `auth/`** dengan struktur:
   ```
   modules/auth/
   ├── auth.module.ts
   ├── auth.controller.ts
   ├── auth.service.ts
   ├── auth.repository.ts
   ├── dto/
   │   ├── register.schema.ts
   │   ├── login.schema.ts
   │   ├── refresh-token.schema.ts
   │   ├── forgot-password.schema.ts
   │   ├── reset-password.schema.ts
   │   └── change-password.schema.ts
   ├── strategies/
   │   ├── jwt.strategy.ts
   │   └── jwt-refresh.strategy.ts
   └── guards/
       ├── jwt-auth.guard.ts
       └── jwt-refresh.guard.ts
   ```
2. **Implementasi setiap fitur auth** sesuai alur di PRD §7.1:
   - Register → hash password (argon2) → simpan user `unverified` → kirim email verifikasi
   - Verify email → validasi token (belum expire, belum dipakai) → set `email_verified_at`
   - Login → validasi email + password → cek `email_verified_at` → buat access + refresh token
   - Refresh → validasi refresh token dari cookie → rotate token → terbitkan token baru
   - Logout → revoke refresh token di DB → hapus cookie
   - Forgot password → buat token reset (hash, expire 1 jam) → kirim email
   - Reset password → validasi token → update password → revoke semua refresh token
   - Change password → validasi password lama → update → opsional revoke sesi lain
   - Me/Profile → return user data + roles + permissions efektif
3. **Buat modul `users/`** sebagai dependensi auth.

> 📖 Detail lengkap: baca `references/auth-module.md`
> 📖 Standar keamanan: baca `references/security-standards.md`

**Aturan Keamanan Wajib:**
- Response forgot-password **selalu sama** (cegah user enumeration)
- Rate limit di login, forgot-password, resend-verification (5x/menit per IP+email)
- Refresh token disimpan sebagai **hash** di database
- Token verifikasi email & reset password: **single-use**, expire jelas

**Output Fase 2:**
- Semua 10 endpoint auth berfungsi
- User baru tidak bisa login sebelum verify email
- Refresh token rotation berjalan benar

---

### Fase 3 — Modul RBAC (Minggu 3)

**Goal:** Sistem Role & Permission lengkap dengan guard.

**Langkah-langkah:**

1. **Buat modul `roles/`** — CRUD role (`admin`, `staff`, `viewer`, dll.)
2. **Buat modul `permissions/`** — list/detail permission (read-only dari UI, generate dari modul)
3. **Implementasi assign:**
   - `POST /roles/:id/permissions` — assign permission ke role
   - `POST /users/:id/roles` — assign role ke user
4. **Buat decorator `@Permissions()`:**
   ```typescript
   // Contoh pemakaian di controller
   @Post()
   @Permissions('product.create')
   create(@Body() dto: CreateProductDto) { ... }
   ```
5. **Buat `PermissionsGuard`:**
   - Baca permission dari JWT/DB
   - Cek user punya permission yang dibutuhkan
   - Return 403 jika tidak punya

> 📖 Detail lengkap: baca `references/rbac-module.md`

**Aturan RBAC:**
- Struktur tabel: `users ↔ user_roles ↔ roles ↔ role_permissions ↔ permissions`
- Konvensi permission: `<module>.<action>` (contoh: `product.view`, `role.assign`)
- **Default-deny:** endpoint tanpa decorator permission eksplisit butuh auth minimal

**Output Fase 3:**
- CRUD role berfungsi
- Permission list tersedia
- Guard + decorator berfungsi (403 untuk user tanpa permission)
- Assign role ke user dan permission ke role berfungsi

---

### Fase 4 — Generator CRUD (Minggu 4–5)

**Goal:** CLI generator yang bisa membuat modul CRUD lengkap dari metadata schema.

**Langkah-langkah:**

1. **Desain format metadata schema** (`schemas/*.schema.json`):
   - Field definition: `name`, `type`, `required`, `unique`, `values` (enum)
   - Relation definition: `name`, `type`, `target`, `foreignKey`/`joinTable`/`mappedBy`, `mode`
   - Features: `pagination`, `filter`, `sort`, `softDelete`, `relations` (visibility)
2. **Buat template engine:**
   - Template untuk: module, controller, service, repository, Zod DTO, entity
   - Template harus menghasilkan file yang langsung berjalan tanpa edit manual
3. **Implementasi CLI command:**
   ```bash
   pnpm generate:crud <module> [--soft-delete] [--pagination]
   ```
4. **Output generator per modul:**
   - `<module>.module.ts`, `<module>.controller.ts`, `<module>.service.ts`, `<module>.repository.ts`
   - `dto/create-<module>.schema.ts`, `dto/update-<module>.schema.ts`, `dto/query-<module>.schema.ts`
   - `entities/<module>.entity.ts`
   - Permission entry di registry
5. **Implementasi dukungan relasi:**
   - **many-to-one:** DTO terima `foreignKey` → service pakai `{ connect: { id } }`
   - **many-to-many:** DTO terima `targetIds[]` → service pakai `{ connect/disconnect }`
   - **one-to-many:** Generate endpoint terpisah (nested create menyusul di v1.1)
6. **Implementasi kontrol visibilitas relasi:**
   - `both` → include di list dan detail
   - `list` → include hanya di list
   - `detail` → include hanya di detail
   - `none` → tidak di-include sama sekali
   - Generate `buildInclude(context)` helper method di service
7. **Post-generate:** jalankan Prettier + ESLint fix otomatis di file hasil generate.

> 📖 Detail lengkap: baca `references/crud-generator.md`
> 📖 Contoh schema: baca `examples/product.schema.json`
> 📖 Contoh output: baca `examples/create-product.schema.ts` dan `examples/product.service.ts`

**Aturan Generator:**
- Validasi field relasi: cek `target` model ada di Prisma schema sebelum generate
- Foreign key relasi divalidasi keberadaannya di DB sebelum `connect` (return 400, bukan error Prisma)
- Zod schema pakai `.strict()` untuk menolak field tidak dikenal
- Swagger decorator otomatis ter-attach via `nestjs-zod`

**Output Fase 4:**
- CLI `generate:crud` berfungsi
- Modul pertama (product) berhasil di-generate dengan relasi
- File hasil generate bebas lint error

---

### Fase 5 — Permission Sync, Testing & Polish (Minggu 6)

**Goal:** Permission sinkronisasi, testing lengkap, dan finalisasi.

**Langkah-langkah:**

1. **Generator Permission Sync:**
   ```bash
   pnpm generate:permission sync
   ```
   - Scan semua `permission.constants.ts` dari seluruh modul
   - Bandingkan dengan data permission di DB
   - Insert baru, **nonaktifkan** yang sudah tidak dipakai (jangan hapus)
2. **Pagination, Filter, Sort:**
   - Query params standar: `page`, `limit`, `sort`, `order`, `search`, `filter`
   - Generator menghasilkan `query-<module>.schema.ts` dengan Zod validation
3. **Testing:**
   - Unit test tiap Service (mock Repository)
   - Integration test tiap Controller (Supertest + test DB)
   - E2E flow: register → verify → login → akses resource → logout
4. **Audit Log dasar (opsional):**
   - Catat: siapa, aksi apa, modul apa, kapan
   - Level ringkas (tanpa diff field-by-field)
5. **Polish:**
   - Review seluruh error message
   - Pastikan Swagger documentation lengkap
   - Jalankan lint & format di seluruh project

> 📖 Detail permission sync: baca `references/permission-generator.md`
> 📖 Detail testing: baca `references/testing-strategy.md`
> 📖 Detail endpoint: baca `references/api-endpoints.md`

**Output Fase 5:**
- Permission sync berfungsi tanpa duplikat
- Unit test + integration test passing
- E2E flow sukses end-to-end

---

## 4. Acceptance Criteria Checklist

### Auth
- [ ] User baru tidak bisa login sebelum verifikasi email
- [ ] Refresh token lama otomatis invalid setelah rotation
- [ ] Forgot-password tidak membocorkan apakah email terdaftar
- [ ] Reset password memaksa semua sesi lama logout

### RBAC
- [ ] User tanpa permission `product.create` mendapat 403 saat POST `/products`
- [ ] Assign/revoke permission ke role langsung berefek ke user terkait

### Generator
- [ ] `pnpm generate:crud <module>` menghasilkan file lengkap tanpa error lint
- [ ] `pnpm generate:permission sync` menambahkan permission baru ke DB tanpa duplikat

### Relasi
- [ ] many-to-one tersimpan lewat `connect`, menolak jika FK tidak ditemukan (400)
- [ ] many-to-many bisa `connect`/`disconnect` tanpa menghapus relasi lain
- [ ] one-to-many dikelola lewat endpoint terpisah
- [ ] Endpoint list tidak menampilkan relasi `visibility: none` atau `detail`
- [ ] Endpoint detail menampilkan relasi `visibility: both` atau `detail`

---

## 5. Referensi Cepat

| Kebutuhan | File Referensi |
|-----------|---------------|
| Arsitektur & folder structure | `references/architecture.md` |
| Detail modul auth | `references/auth-module.md` |
| Detail modul RBAC | `references/rbac-module.md` |
| Detail CRUD generator | `references/crud-generator.md` |
| Detail permission generator | `references/permission-generator.md` |
| Upload dan Pengelolaan Berkas | [`references/file-upload.md`](file:///Users/rezkikarmila/fauzi/programing/admin-genrator-crud/.agents/skills/nestjs-crud-generator/references/file-upload.md) |
| Prisma schema lengkap | `references/database-schema.md` |
| Standar keamanan | `references/security-standards.md` |
| Strategi testing | `references/testing-strategy.md` |
| Daftar API endpoint | `references/api-endpoints.md` |
| Fitur Domain Konveksi & Arsitektur Terapan | [`references/konveksi-domain-features.md`](file:///Users/rezkikarmila/fauzi/programing/konveksi/service/.agents/skills/nestjs-crud-generator/references/konveksi-domain-features.md) |
| Contoh metadata schema | `examples/product.schema.json` |
| Contoh Zod DTO output | `examples/create-product.schema.ts` |
| Contoh service output | `examples/product.service.ts` |
