---
name: fullstack-integration-contract
description: |
  Panduan kontrak API dan standar integrasi backend NestJS untuk dikonsumsi frontend.
  Mencakup: (1) Format response standar (success/error), (2) Auth token contract
  (access token di body, refresh token di httpOnly cookie, rotating refresh),
  (3) CORS & Cookie configuration, (4) Registry endpoint auth & master data,
  (5) Checklist menambah endpoint baru agar siap dikonsumsi frontend.
  Gunakan skill ini setiap kali membuat endpoint baru atau memodifikasi kontrak API.
---

# Kontrak Integrasi Full-Stack — Sisi Backend (Service)

Skill ini memastikan setiap endpoint yang dibuat atau dimodifikasi di backend **langsung siap dikonsumsi** oleh frontend Next.js tanpa perlu adaptasi tambahan.

> **Prinsip Utama:** Backend adalah *source of truth* untuk kontrak data. Frontend meng-mirror kontrak ini. Setiap perubahan di backend WAJIB didokumentasikan di sini agar frontend selalu sinkron.

---

## 1. Format Response Standar

### 1.1 Response Sukses

Semua endpoint menggunakan `ResponseInterceptor` yang secara otomatis membungkus response menjadi format berikut:

```typescript
// Response tunggal (detail, create, update)
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}

// Response dengan pagination (list)
{
  "success": true,
  "data": [ ... ],
  "message": "Optional message",
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### 1.2 Response Error

Semua error diformat oleh `HttpExceptionFilter`:

```typescript
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",          // Kode HTTP error (UPPER_SNAKE_CASE)
    "message": "Deskripsi error",
    "details": [                     // Array detail (opsional, dari validasi Zod)
      {
        "field": "email",
        "message": "Invalid email address"
      }
    ]
  }
}
```

### 1.3 Kode Error HTTP yang Digunakan

| Kode | Situasi |
|------|---------|
| `400` | Validasi gagal (Zod), data tidak valid |
| `401` | Token tidak ada, expired, atau invalid |
| `403` | User tidak punya permission atau email belum diverifikasi |
| `404` | Resource tidak ditemukan |
| `409` | Konflik data (email/SKU sudah ada) |
| `429` | Rate limit terlampaui |
| `500` | Server error internal |

### Aturan untuk Developer Backend:

1. **JANGAN** mengubah format response di atas — interceptor menangani secara otomatis.
2. **JANGAN** membungkus response manual di controller (`return { success: true, data: ... }`). Cukup return data langsung.
3. Untuk response list dengan pagination, return objek `{ data, meta }` — interceptor akan meng-extract dan membungkusnya.
4. Gunakan NestJS exceptions (`BadRequestException`, `UnauthorizedException`, dll.) untuk error — filter akan menangani formatnya.

---

## 2. Kontrak Autentikasi & Token

### 2.1 Alur Token

```
Login → Response body: { accessToken, user }
      → Set-Cookie: refreshToken (httpOnly, secure, sameSite=strict)

Protected Request → Header: Authorization: Bearer <accessToken>

Token Expired (401) → Frontend call POST /auth/refresh
                    → Cookie refreshToken dikirim otomatis
                    → Response: { accessToken } + Cookie baru (rotate)

Logout → POST /auth/logout → Cookie refreshToken dihapus
```

### 2.2 Spesifikasi Token

| Token | Lokasi | Durasi | Format |
|-------|--------|--------|--------|
| Access Token | Response body → disimpan di memory (Zustand) | 15 menit | JWT signed |
| Refresh Token | httpOnly cookie (`refreshToken`) | 7 hari | Random 64-byte hex, disimpan hash SHA-256 di DB |

### 2.3 Cookie Configuration (HARUS SINKRON dengan Frontend)

```typescript
// Cookie options di auth.controller.ts
const getCookieOptions = (): CookieOptions => ({
  httpOnly: true,                              // Tidak bisa diakses JavaScript
  secure: process.env.NODE_ENV === "production", // HTTPS only di prod
  sameSite: "strict",                           // Cegah CSRF
  path: "/api/v1/auth",                         // Hanya dikirim ke auth endpoints
  maxAge: 7 * 24 * 60 * 60 * 1000,             // 7 hari (ms)
});
```

### 2.4 Standar Keamanan Auth

| Aspek | Implementasi |
|-------|-------------|
| Password hashing | Argon2 (bukan bcrypt) |
| Refresh token storage | Hash SHA-256 di database |
| Refresh token rotation | Token lama di-revoke setiap kali refresh |
| Reset password | Revoke SEMUA refresh token user |
| Forgot password response | Selalu response generik (cegah user enumeration) |
| Email verification | Token single-use, expire 24 jam |
| Password reset token | Single-use, expire 1 jam |
| Account inactive | Login ditolak dengan 403 |

### Aturan untuk Developer Backend:

1. **JANGAN** mengirim refresh token di response body — selalu via httpOnly cookie.
2. **JANGAN** menyimpan refresh token plain di database — selalu hash SHA-256.
3. Setiap rotate refresh token, **WAJIB** revoke token lama.
4. Endpoint forgot-password dan resend-verification HARUS return response generik yang sama, apapun kondisi user.

---

## 3. CORS & Konfigurasi Server

### 3.1 CORS (di `main.ts`)

```typescript
app.enableCors({
  origin: true,        // Di production: ganti dengan domain frontend
  credentials: true,   // WAJIB true — agar cookie dikirim cross-origin
});
```

### 3.2 Global Prefix

```
Base URL: http://localhost:3000/api/v1
```

Semua endpoint menggunakan prefix `/api/v1`. Frontend WAJIB mengarahkan fetch ke URL ini.

### 3.3 Static Assets

Upload file diakses via:
```
http://localhost:3000/uploads/<subfolder>/<filename>
```

### Aturan:

1. **`credentials: true`** WAJIB aktif — tanpa ini cookie refresh token tidak akan dikirim dari frontend.
2. Di production, ganti `origin: true` dengan domain frontend spesifik.
3. Pastikan `cookieParser()` terpasang sebelum route handler.

---

## 4. Registry Endpoint

### 4.1 Endpoint Auth (`/api/v1/auth/`)

| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| `POST` | `/auth/register` | Public | Registrasi user baru |
| `POST` | `/auth/verify-email` | Public | Verifikasi email via token |
| `POST` | `/auth/resend-verification` | Public | Kirim ulang email verifikasi |
| `POST` | `/auth/login` | Public | Login → return accessToken + set cookie |
| `POST` | `/auth/refresh` | Public (butuh cookie) | Rotate refresh token |
| `POST` | `/auth/logout` | Public (butuh cookie) | Revoke refresh token + hapus cookie |
| `POST` | `/auth/forgot-password` | Public | Kirim email reset password |
| `POST` | `/auth/reset-password` | Public | Reset password via token |
| `POST` | `/auth/change-password` | Authenticated | Ubah password (butuh password lama) |
| `GET`  | `/auth/me` | Authenticated | Ambil profil user + roles + permissions |
| `PATCH`| `/auth/profile` | Authenticated | Update profil + upload avatar (multipart) |

### 4.2 Endpoint Master Data (`/api/v1/<resource>/`)

Setiap modul master data memiliki endpoint CRUD standar:

| Method | Path | Permission | Deskripsi |
|--------|------|-----------|-----------|
| `GET` | `/<resource>` | `<module>.view` | List dengan pagination, sort, search, filter |
| `GET` | `/<resource>/:id` | `<module>.view` | Detail by ID |
| `POST` | `/<resource>` | `<module>.create` | Create baru |
| `PATCH` | `/<resource>/:id` | `<module>.update` | Update by ID |
| `DELETE` | `/<resource>/:id` | `<module>.delete` | Soft delete by ID |

**Modul master data yang tersedia:**
- `products` — Produk
- `customers` — Pelanggan
- `orders` — Pesanan
- `invoices` — Faktur
- `payments` — Pembayaran
- `raw-materials` — Bahan Baku
- `stock-movements` — Pergerakan Stok
- `production-logs` — Log Produksi
- `designs` — Desain

### 4.3 Query Parameters Standar (List Endpoint)

```
?page=1&limit=10&sort=createdAt&order=desc&search=keyword&include=true
```

| Param | Tipe | Default | Deskripsi |
|-------|------|---------|-----------|
| `page` | number | 1 | Halaman (mulai dari 1) |
| `limit` | number | 10 | Item per halaman (maks 100) |
| `sort` | string | `createdAt` | Kolom sort (berbeda per modul) |
| `order` | `asc` \| `desc` | `desc` | Arah sort |
| `search` | string | - | Pencarian teks |
| `include` | boolean | true | Sertakan relasi atau tidak |

---

## 5. Checklist Menambah Endpoint Baru

Setiap kali menambah endpoint baru di backend, pastikan:

- [ ] Response mengikuti format standar `ApiResponse<T>` (interceptor otomatis)
- [ ] Error menggunakan NestJS exceptions yang tepat (bukan `throw new Error()`)
- [ ] Jika perlu auth: pastikan guard JWT aktif (default global)
- [ ] Jika perlu permission: tambah decorator `@Permissions(PERMISSIONS.MODULE.ACTION)`
- [ ] Jika public: tambah decorator `@Public()`
- [ ] Validasi input menggunakan Zod schema dengan `.strict()`
- [ ] Swagger decorator ditambahkan via file `*.swagger.ts` terpisah
- [ ] Dokumentasikan di registry endpoint di atas
- [ ] Informasikan ke tim frontend tentang kontrak baru

---

## 6. Type Reference untuk Frontend

Saat frontend membuat type mirror, gunakan referensi dari:

| Backend Source | Frontend Mirror |
|----------------|----------------|
| `common/interfaces/response.interface.ts` | `types/api.types.ts` |
| `auth/dto/*.schema.ts` | `types/auth.types.ts` |
| `master/<module>/dto/*.schema.ts` | `types/entities/<module>.types.ts` |
| `common/constants/permission.constants.ts` | `types/permissions.types.ts` |

> **PENTING:** Frontend TIDAK import langsung dari service. Type di-mirror manual dan disinkronkan saat ada perubahan schema.
