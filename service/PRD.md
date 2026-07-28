# PRD — Generator Master CRUD + Role/Permission (RBAC) + Autentikasi

### Project Belajar: NestJS + Prisma Code Generator System

**Versi:** 1.1
**Tanggal:** 27 Juli 2026
**Status:** Draft untuk implementasi bertahap
**Tipe Project:** Learning project (self-directed, boleh dikerjakan bertahap per fase)

**Riwayat Perubahan:**

- **v1.0** — Draft awal PRD.
- **v1.1** — Menambahkan desain dukungan relasi (many-to-one, one-to-many, many-to-many) pada generator CRUD beserta kontrol visibilitas relasi per endpoint (list/detail); mengganti library validasi dari `class-validator` menjadi **Zod**; mengonfirmasi **PostgreSQL** sebagai keputusan final (bukan lagi opsi yang bisa berubah).

---

## 1. Ringkasan Eksekutif

Project ini bertujuan membangun sebuah **backend starter kit + generator CLI** berbasis NestJS yang bisa:

1. Meng-generate **modul CRUD master data** secara konsisten dari sebuah skema/metadata (tanpa menulis boilerplate manual tiap kali bikin resource baru).
2. Menyediakan **sistem Role & Permission (RBAC)** yang aman dan bisa di-assign dinamis.
3. Menyediakan **modul autentikasi lengkap**: register, verifikasi email, login, refresh token, forgot password, reset password, change password, dan logout.

Selain sebagai tool yang berguna, project ini dirancang sebagai **sarana belajar** konsep: Clean Architecture, RBAC, JWT flow yang aman, dan code-generation berbasis metadata.

---

## 2. Tujuan & Sasaran Belajar

### 2.1 Tujuan Teknis (Product Goals)

- Membuat generator yang mampu membuat 1 modul CRUD lengkap (controller, service, repository, DTO, permission) dalam hitungan detik dari satu perintah CLI.
- Auth flow yang production-grade secara konsep (access + refresh token, hashing password, token revocation).
- Permission granular berbasis kode string (`resource.action`) yang otomatis ter-sinkron dari generator ke database.

### 2.2 Tujuan Belajar (Learning Goals)

- Memahami pemisahan layer: Presentation → Application → Domain → Infrastructure.
- Memahami cara kerja JWT + refresh token rotation dan kenapa disimpan di HTTP-only cookie.
- Memahami desain RBAC: `users` ↔ `roles` ↔ `permissions` (many-to-many).
- Memahami dasar code generation: metadata → template → file output.
- Latihan menulis unit test & integration test di NestJS.

---

## 3. Lingkup (Scope)

### 3.1 In-Scope (v1)

- Auth: register, verify email, login, refresh, logout, forgot password, reset password, change password, get profile (`/me`).
- RBAC: CRUD role, CRUD permission, assign permission ke role, assign role ke user, guard + decorator berbasis permission.
- Generator CRUD: generate modul master data dari metadata (field, tipe, validasi berbasis **Zod**, relasi **many-to-one** dan **many-to-many** lengkap dengan kontrol visibilitas relasi per endpoint, opsi soft delete/pagination).
- Generator Permission: sinkronisasi otomatis semua permission dari seluruh modul ke database (seed).
- Dokumentasi API otomatis (Swagger).

### 3.2 Out-of-Scope (v1 — bisa jadi fase lanjutan)

- Multi-tenancy (multi organisasi/workspace dalam satu instance).
- Audit log detail per-field (v1 cukup log aksi + before/after ringkas).
- Nested create/update otomatis untuk relasi **one-to-many** (mis. `Product → ProductImage`). Di v1, relasi jenis ini dikelola lewat endpoint terpisah; nested create baru dipertimbangkan di v1.1.
- Upload file generator otomatis (disiapkan strukturnya, implementasi storage menyusul).
- Scaling horizontal / multi-instance session sync (Redis dianggap opsional, bukan wajib).

---

## 4. Aktor / Target Pengguna

| Aktor                | Deskripsi                                                                           |
| -------------------- | ----------------------------------------------------------------------------------- |
| **End User**         | Pengguna aplikasi yang register, login, dan menggunakan fitur sesuai permission-nya |
| **Admin**            | Mengelola role, permission, dan user lain                                           |
| **Developer (Anda)** | Menjalankan CLI generator untuk membuat modul master data baru                      |

---

## 5. Asumsi & Keputusan Desain

Karena ini project belajar, beberapa keputusan default diambil agar scope tidak melebar. Bisa diubah sesuai kebutuhan:

| Area                       | Keputusan Default                                                                                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database                   | PostgreSQL                                                                                                                                           |
| ORM                        | Prisma                                                                                                                                               |
| Auth token                 | JWT access token (short-lived, ±15 menit) + refresh token (long-lived, ±7 hari, rotating)                                                            |
| Penyimpanan token client   | HTTP-only, secure cookie (bukan localStorage)                                                                                                        |
| Verifikasi email           | Token link (bukan OTP) — dikirim ke email, expire 24 jam                                                                                             |
| Reset password             | Token link, expire 1 jam, single-use                                                                                                                 |
| Validasi input             | **Zod** (via `nestjs-zod` sebagai integrasi ke `ZodValidationPipe` & DTO NestJS)                                                                     |
| Password hashing           | `argon2` (lebih aman dari bcrypt untuk project baru)                                                                                                 |
| Cache/session store        | Redis — opsional, dipakai untuk refresh token blacklist & rate limiting                                                                              |
| Package manager            | pnpm                                                                                                                                                 |
| Mode relasi default        | many-to-one → `foreignKey` + `connect`; many-to-many → `connect`/`disconnect`; one-to-many → endpoint terpisah dulu (nested create menyusul di v1.1) |
| Kontrol visibilitas relasi | Per-relasi, nilai `visibility`: `both` \| `list` \| `detail` \| `none`                                                                               |

---

## 6. Arsitektur Sistem

**Pola:** Modular Monolith + Clean Architecture ringan.

```
Request → Controller (Presentation)
        → Service (Application: use case, orchestration)
        → Repository (Infrastructure: Prisma query)
        → Domain (Entity, Permission constant, Business rule)
```

Prinsip kunci:

- Controller **tidak** boleh langsung memanggil Prisma. Selalu lewat Service → Repository.
- Authentication (siapa usernya) dan Authorization (boleh apa) dipisah tegas — tidak dicampur dalam satu guard/logic.
- Permission check dilakukan di layer Guard (metadata route), bukan di dalam service (supaya reusable & terlihat jelas di controller).

---

## 7. Modul Fungsional

### 7.1 Modul Autentikasi

| Fitur               | Deskripsi Alur Singkat                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Register**        | User submit email, nama, password → password di-hash → user dibuat dengan status `unverified` → kirim email verifikasi                                                          |
| **Verify Email**    | User klik link berisi token → token divalidasi (belum expire, belum dipakai) → `email_verified_at` diisi                                                                        |
| **Login**           | Validasi email + password → jika `email_verified_at` null, tolak login dengan pesan jelas → jika valid, buat access token + refresh token → refresh token disimpan (hash) di DB |
| **Refresh Token**   | Client kirim refresh token (dari cookie) → validasi & cek belum revoked → buat access token baru → (rotating) refresh token lama direvoke, yang baru diterbitkan                |
| **Logout**          | Refresh token yang aktif direvoke di DB → cookie dihapus                                                                                                                        |
| **Forgot Password** | User submit email → jika ada, buat token reset (hash disimpan, expire 1 jam) → kirim email berisi link                                                                          |
| **Reset Password**  | User submit token + password baru → validasi token → update password → revoke semua refresh token user (paksa re-login)                                                         |
| **Change Password** | User login submit password lama + baru → validasi password lama → update → opsional revoke semua sesi lain                                                                      |
| **Me / Profile**    | Return data user + role + daftar permission efektif                                                                                                                             |

**Catatan keamanan penting:**

- Response forgot-password **selalu sama** baik email terdaftar atau tidak (mencegah user enumeration).
- Rate limit di endpoint login, forgot-password, dan resend-verification (mis. 5x/menit per IP+email).
- Refresh token disimpan sebagai **hash**, bukan plaintext, di database.

### 7.2 Modul Role & Permission (RBAC)

| Fitur                    | Deskripsi                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| CRUD Role                | Admin bisa membuat/mengubah/menghapus role (mis. `admin`, `staff`, `viewer`)                                             |
| CRUD Permission          | Umumnya **read-only dari UI** — permission utamanya di-generate otomatis dari modul, tapi tetap ada endpoint list/detail |
| Assign Permission → Role | Admin memilih permission mana saja yang dimiliki suatu role                                                              |
| Assign Role → User       | Admin memberi satu atau lebih role ke user                                                                               |
| Guard + Decorator        | `@Permissions('product.create')` di controller → `PermissionsGuard` cek token user punya permission tsb                  |

**Struktur tabel inti:** `users` ↔ `user_roles` ↔ `roles` ↔ `role_permissions` ↔ `permissions` (semua many-to-many lewat tabel pivot).

**Konvensi penamaan permission:** `<module>.<action>`, contoh: `product.view`, `product.create`, `product.update`, `product.delete`, `role.assign`, `user.manage`.

### 7.3 Modul Generator CRUD Master Data

**Input generator** (berupa file metadata, mis. `schemas/product.schema.json`) — versi lengkap dengan field, relasi, dan kontrol visibilitas:

```json
{
  "module": "product",
  "type": "crud",
  "entity": "Product",
  "table": "products",
  "fields": [
    { "name": "name", "type": "string", "required": true },
    { "name": "sku", "type": "string", "required": true, "unique": true },
    { "name": "price", "type": "number", "required": true },
    { "name": "status", "type": "enum", "values": ["active", "inactive"] }
  ],
  "relations": [
    {
      "name": "category",
      "type": "many-to-one",
      "target": "Category",
      "foreignKey": "categoryId",
      "required": true,
      "mode": "connect"
    },
    {
      "name": "tags",
      "type": "many-to-many",
      "target": "Tag",
      "joinTable": "product_tags",
      "mode": "connect-disconnect"
    },
    {
      "name": "images",
      "type": "one-to-many",
      "target": "ProductImage",
      "mappedBy": "productId",
      "mode": "separate-endpoint"
    }
  ],
  "features": {
    "pagination": true,
    "filter": true,
    "sort": true,
    "softDelete": true,
    "relations": {
      "category": { "visibility": "both" },
      "tags": { "visibility": "list" },
      "images": { "visibility": "detail" }
    }
  },
  "permissions": ["view", "create", "update", "delete"]
}
```

**Output generator** — file yang otomatis dibuat:

- `product.module.ts`, `product.controller.ts`, `product.service.ts`, `product.repository.ts`
- `dto/create-product.schema.ts`, `dto/update-product.schema.ts`, `dto/query-product.schema.ts` (Zod schema, bukan class)
- `entities/product.entity.ts`
- Entry permission baru terdaftar otomatis ke registry (siap di-sync ke DB)
- Swagger decorator otomatis ter-attach di controller (dari Zod schema via `nestjs-zod`)

#### 7.3.1 Mode Relasi yang Didukung Generator

Sesuai rekomendasi paling aman untuk generator yang masih dikembangkan, tiap tipe relasi punya mode default:

| Tipe Relasi      | Contoh                   | Mode Direkomendasikan       | Cara Kerja di Service                                                                            |
| ---------------- | ------------------------ | --------------------------- | ------------------------------------------------------------------------------------------------ |
| **many-to-one**  | `Product → Category`     | `foreignKey` + `connect`    | DTO terima `categoryId`; service pakai `category: { connect: { id: dto.categoryId } }`           |
| **many-to-many** | `Product ↔ Tag`          | `connect` / `disconnect`    | DTO terima `tagIds: number[]`; service pakai `tags: { connect: dto.tagIds.map(id => ({ id })) }` |
| **one-to-many**  | `Product → ProductImage` | Endpoint terpisah dulu (v1) | Image **tidak** dikirim nested di payload product; dikelola lewat `/products/:id/images`         |

Alasan one-to-many belum nested di v1: nested create/update butuh penanganan transaksi (create + delete orphan) yang lebih rawan bug untuk generator yang baru dikembangkan. Setelah generator dan flow dasarnya stabil, mode `nested-create` bisa ditambahkan sebagai opsi lanjutan.

#### 7.3.2 Kontrol Visibilitas Relasi di Response API

Setiap relasi punya field `visibility` di `features.relations.<nama>`, dengan nilai:

| Nilai    | Efek                                                                        |
| -------- | --------------------------------------------------------------------------- |
| `both`   | Relasi di-include di endpoint **list** maupun **detail**                    |
| `list`   | Relasi hanya di-include di endpoint **list**                                |
| `detail` | Relasi hanya di-include di endpoint **detail**                              |
| `none`   | Relasi **tidak** di-include sama sekali di response (tetap ada di database) |

Generator membaca konfigurasi ini untuk membangun clause `include` Prisma yang berbeda antara query list dan query detail — bukan satu `include` yang sama untuk semua endpoint. Ini menjaga endpoint list tetap ringan sementara endpoint detail bisa menampilkan relasi lengkap.

#### 7.3.3 Contoh Zod Schema Hasil Generate (`create-product.schema.ts`)

```typescript
import { z } from "zod";

export const CreateProductSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  price: z.number().positive(),
  status: z.enum(["active", "inactive"]).default("active"),
  categoryId: z.number().int(), // many-to-one → wajib, mode connect
  tagIds: z.array(z.number().int()).optional(), // many-to-many → opsional, mode connect
  // images sengaja TIDAK ada di sini — dikelola via /products/:id/images
});

export type CreateProductDto = z.infer<typeof CreateProductSchema>;
```

#### 7.3.4 Contoh Output Service (Prisma) Hasil Generate

```typescript
async create(dto: CreateProductDto) {
  return this.prisma.product.create({
    data: {
      name: dto.name,
      sku: dto.sku,
      price: dto.price,
      status: dto.status,
      category: { connect: { id: dto.categoryId } },
      tags: dto.tagIds?.length
        ? { connect: dto.tagIds.map((id) => ({ id })) }
        : undefined,
    },
    include: this.buildInclude('detail'), // include ditentukan dari features.relations
  });
}

private buildInclude(context: 'list' | 'detail') {
  // dibangun otomatis oleh generator dari features.relations.<nama>.visibility
  return {
    category: ['both', context].includes('both') || context === 'detail',
    tags: context === 'list',
    images: context === 'detail',
  };
}
```

**Alur proses generator (diperbarui):**

1. Baca file metadata (`schemas/*.schema.json`), termasuk blok `relations` dan `features.relations`.
2. Validasi field, tipe relasi, dan konsistensi target model (mis. `Category` harus ada di Prisma schema).
3. Render template (Handlebars/EJS) → tulis file ke `modules/master/<nama>/`, termasuk Zod schema dan `buildInclude()` helper.
4. Update file registry permission (`permission.constants.ts`).
5. Daftarkan module ke `app.module.ts` (opsional: auto-import atau manual).
6. Jalankan Prettier + ESLint fix otomatis di file hasil generate.

**Contoh CLI:**

```bash
pnpm generate:crud product
pnpm generate:crud customer --soft-delete
pnpm generate:permission sync
```

### 7.4 Modul Generator Permission (Sinkronisasi)

Setelah generate CRUD modul baru, permission baru **belum otomatis ada di database**. Perintah `generate:permission sync`:

1. Scan seluruh `permission.constants.ts` dari semua modul.
2. Bandingkan dengan data permission yang sudah ada di DB.
3. Insert permission baru, tandai permission yang sudah tidak dipakai (tanpa hapus, cukup nonaktifkan) agar tidak merusak relasi role yang sudah ada.

### 7.5 Modul Audit Log (Fase Lanjut — opsional v1.1)

Mencatat: siapa, aksi apa, modul apa, kapan. Cukup level ringkas dulu (tidak perlu diff field-by-field di v1).

---

## 8. Model Data (Skema Inti)

| Tabel                       | Kolom Kunci                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `users`                     | id, name, email (unique), password_hash, email_verified_at, is_active, created_at, updated_at |
| `roles`                     | id, name, code (unique), description                                                          |
| `permissions`               | id, name, code (unique, format `module.action`), module, action                               |
| `user_roles`                | user_id, role_id                                                                              |
| `role_permissions`          | role_id, permission_id                                                                        |
| `refresh_tokens`            | id, user_id, token_hash, expires_at, revoked_at                                               |
| `email_verification_tokens` | id, user_id, token_hash, expires_at, used_at                                                  |
| `password_reset_tokens`     | id, user_id, token_hash, expires_at, used_at                                                  |
| `audit_logs` (opsional)     | id, user_id, action, module, entity_id, created_at                                            |

### 8.1 Contoh Skema dengan Relasi (Ilustrasi Modul `product`)

Tabel di bawah ini bukan bagian dari skema inti, melainkan contoh konkret untuk memvalidasi desain relasi generator di §7.3:

| Tabel            | Kolom Kunci                                        | Relasi                                 |
| ---------------- | -------------------------------------------------- | -------------------------------------- |
| `categories`     | id, name                                           | —                                      |
| `products`       | id, name, sku, price, status, **category_id** (FK) | many-to-one → `categories`             |
| `tags`           | id, name                                           | —                                      |
| `product_tags`   | product_id, tag_id                                 | pivot many-to-many `products` ↔ `tags` |
| `product_images` | id, **product_id** (FK), url, alt                  | one-to-many dari `products`            |

---

## 9. Spesifikasi API (Ringkasan Endpoint)

**Auth**
| Method | Endpoint |
|---|---|
| POST | `/auth/register` |
| POST | `/auth/verify-email` |
| POST | `/auth/resend-verification` |
| POST | `/auth/login` |
| POST | `/auth/refresh` |
| POST | `/auth/logout` |
| POST | `/auth/forgot-password` |
| POST | `/auth/reset-password` |
| POST | `/auth/change-password` |
| GET | `/auth/me` |

**RBAC**
| Method | Endpoint |
|---|---|
| GET/POST | `/roles` |
| PATCH/DELETE | `/roles/:id` |
| GET | `/permissions` |
| POST | `/roles/:id/permissions` |
| POST | `/users/:id/roles` |

**Contoh Master Resource (hasil generator — `product`)**
| Method | Endpoint |
|---|---|
| GET | `/products` (pagination, filter, sort) |
| GET | `/products/:id` |
| POST | `/products` |
| PATCH | `/products/:id` |
| DELETE | `/products/:id` (soft delete) |
| POST | `/products/:id/images` (relasi one-to-many, endpoint terpisah — lihat §7.3.1) |
| DELETE | `/products/:id/images/:imageId` |

> Relasi `category` dan `tags` **tidak** butuh endpoint terpisah — keduanya dikirim langsung sebagai `categoryId` dan `tagIds` di body `POST`/`PATCH /products`, lalu ditampilkan atau tidaknya di response diatur oleh `visibility` (§7.3.2), bukan oleh query param.

---

## 10. Keamanan (Security Requirements)

- Password di-hash dengan `argon2`, tidak pernah disimpan/di-log plaintext.
- Access token JWT umur pendek (±15 menit); refresh token rotating + disimpan sebagai hash.
- Semua endpoint sensitif (login, forgot-password, resend-verification) diberi rate limiting.
- Validasi input ketat di setiap DTO menggunakan **Zod** (`.strict()` pada schema untuk menolak field yang tidak dikenal).
- Foreign key relasi (mis. `categoryId`, `tagIds`) divalidasi keberadaannya di database sebelum `connect` dieksekusi, agar error jadi `400 Bad Request` yang jelas, bukan error Prisma mentah.
- Default-deny: endpoint tanpa decorator permission eksplisit dianggap butuh auth minimal (bukan permission publik).
- Token verifikasi email & reset password: single-use, expire jelas, dan di-cek revoked/used sebelum diproses.
- CORS dikonfigurasi eksplisit (whitelist origin), bukan `*`.

---

## 11. Non-Functional Requirements

- **Maintainability:** Struktur folder modul konsisten agar generator bisa diprediksi.
- **Testability:** Tiap service punya unit test; tiap controller minimal 1 integration test (happy path + 1 error case).
- **Observability:** Logging request dasar (method, path, status, durasi) via interceptor.
- **Performance:** Tidak perlu optimasi skala besar di v1 — fokus ke kebenaran logic dan kerapian kode.

---

## 12. Tech Stack

| Layer                       | Tools                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| Framework                   | NestJS                                                                                             |
| ORM                         | Prisma                                                                                             |
| Database                    | PostgreSQL                                                                                         |
| Auth                        | JWT (access + refresh) + Passport strategy                                                         |
| Validasi                    | **Zod** + `nestjs-zod` (schema-based, cocok untuk validasi field, array relasi, dan nested object) |
| Password hashing            | argon2                                                                                             |
| Cache/rate-limit (opsional) | Redis                                                                                              |
| Dokumentasi API             | Swagger/OpenAPI                                                                                    |
| Template generator          | Handlebars atau ts-morph                                                                           |
| Testing                     | Jest + Supertest                                                                                   |

---

## 13. Struktur Folder (Ringkas)

```
src/
├─ common/ (decorators, guards, interceptors, filters, constants)
├─ database/ (prisma.service.ts, seeds/)
├─ modules/
│  ├─ auth/
│  ├─ users/
│  ├─ roles/
│  ├─ permissions/
│  └─ master/
│     └─ product/ (contoh hasil generator)
├─ generated/ (registry & template hasil generator)
└─ tools/generator/ (crud.generator.ts, permission.generator.ts, templates/)
```

---

## 14. Roadmap Implementasi

| Fase       | Fokus                                                                                                                                                                                                | Estimasi   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| **Fase 1** | Setup NestJS + Prisma + config + response wrapper + exception filter                                                                                                                                 | Minggu 1   |
| **Fase 2** | Modul Auth lengkap (register → verify → login → refresh → logout → forgot/reset password)                                                                                                            | Minggu 2   |
| **Fase 3** | Modul RBAC (CRUD role/permission, assign, guard + decorator)                                                                                                                                         | Minggu 3   |
| **Fase 4** | Generator CRUD (desain metadata schema termasuk `relations` & `features.relations.visibility`, integrasi Zod, template engine, CLI, generate modul pertama dengan relasi many-to-one & many-to-many) | Minggu 4–5 |
| **Fase 5** | Generator Permission sync, audit log dasar, pagination/filter/sort, testing e2e, polish                                                                                                              | Minggu 6   |

---

## 15. Kriteria Penerimaan (Acceptance Criteria)

**Auth**

- [ ] User baru tidak bisa login sebelum verifikasi email
- [ ] Refresh token lama otomatis invalid setelah rotation
- [ ] Forgot-password tidak membocorkan apakah email terdaftar
- [ ] Reset password memaksa semua sesi lama logout

**RBAC**

- [ ] User tanpa permission `product.create` mendapat 403 saat POST `/products`
- [ ] Assign/revoke permission ke role langsung berefek ke user terkait (tanpa perlu re-login jika permission dicek real-time dari DB, atau berefek setelah refresh token jika di-cache di JWT)

**Generator**

- [ ] `pnpm generate:crud <module>` menghasilkan file lengkap tanpa error lint
- [ ] `pnpm generate:permission sync` menambahkan permission baru ke DB tanpa duplikat

**Relasi**

- [ ] Relasi many-to-one (`category`) tersimpan lewat `connect` menggunakan `categoryId`, dan menolak request jika `categoryId` tidak ditemukan
- [ ] Relasi many-to-many (`tags`) bisa di-`connect`/`disconnect` lewat `tagIds` tanpa menghapus relasi tag lain yang tidak disebut
- [ ] Relasi one-to-many (`images`) dikelola lewat endpoint terpisah (`/products/:id/images`), bukan nested di payload `POST /products`
- [ ] Endpoint list **tidak** menampilkan relasi dengan `visibility: none` atau `visibility: detail`
- [ ] Endpoint detail menampilkan seluruh relasi dengan `visibility: both` atau `visibility: detail`

---

## 16. Strategi Testing

- **Unit test:** tiap Service (mock Repository), fokus ke business rule (mis. validasi status verifikasi sebelum login).
- **Integration test:** Controller + Guard menggunakan Supertest terhadap test database.
- **E2E flow:** register → verify → login → akses resource ber-permission → logout, dijalankan sebagai satu skenario penuh.

---

## 17. Risiko & Mitigasi

| Risiko                                                                                                                                      | Mitigasi                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope melebar karena banyak ide fitur tambahan                                                                                              | Timebox tiap fase, fitur baru masuk backlog v1.1                                                                                               |
| Template generator jadi kaku saat kebutuhan field makin kompleks                                                                            | Mulai dari tipe field paling umum (string, number, enum, boolean, date), relasi kompleks tetap manual dulu                                     |
| Nested create/update untuk relasi one-to-many langsung di payload utama menambah kompleksitas validasi & transaksi (create + delete orphan) | Di v1, one-to-many (`images`) wajib lewat endpoint terpisah (§7.3.1); nested create baru dipertimbangkan setelah generator dasar stabil (v1.1) |
| Refresh token / cookie strategy membingungkan saat implementasi                                                                             | Ikuti flow di §7.1 secara literal dulu sebelum bereksperimen dengan strategi lain                                                              |

---

## 18. Lampiran

**Contoh command CLI generator:**

```bash
pnpm generate:crud product --soft-delete --pagination
pnpm generate:auth
pnpm generate:permission sync
pnpm generate:module inventory
```

**Contoh konvensi permission:**

```
product.view / product.create / product.update / product.delete
role.view / role.create / role.update / role.delete / role.assign
user.view / user.manage
```

**Contoh konfigurasi relasi minimal (potongan `features.relations`):**

```json
{
  "features": {
    "relations": {
      "category": { "visibility": "both" },
      "tags": { "visibility": "list" },
      "images": { "visibility": "detail" }
    }
  }
}
```

---

_Dokumen ini masih berupa draft yang bisa terus disempurnakan. Keputusan pada §5 — PostgreSQL, Zod, argon2, JWT + refresh token rotating, dan mode relasi default (§7.3.1) — sudah final untuk v1 kecuali disebutkan lain di percakapan berikutnya. Bagian yang masih terbuka untuk didiskusikan lebih lanjut: mode `nested-create` untuk one-to-many, dan apakah relation visibility perlu bisa di-override lewat query param di masa depan._
