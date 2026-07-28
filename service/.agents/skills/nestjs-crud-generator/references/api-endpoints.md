# API Endpoints — Spesifikasi Lengkap

## Overview

Daftar lengkap semua API endpoint beserta method, path, auth requirement, permission, request body, dan response format.

---

## Base URL

```
http://localhost:3000/api/v1
```

---

## 1. Auth Endpoints

Semua endpoint auth **tidak** memerlukan permission (beberapa butuh auth, beberapa publik).

| # | Method | Path | Auth | Permission | Deskripsi |
|---|--------|------|------|------------|-----------|
| 1 | POST | `/auth/register` | ❌ Public | — | Register user baru |
| 2 | POST | `/auth/verify-email` | ❌ Public | — | Verifikasi email |
| 3 | POST | `/auth/resend-verification` | ❌ Public | — | Kirim ulang email verifikasi |
| 4 | POST | `/auth/login` | ❌ Public | — | Login |
| 5 | POST | `/auth/refresh` | ❌ Cookie | — | Refresh access token |
| 6 | POST | `/auth/logout` | ✅ JWT | — | Logout |
| 7 | POST | `/auth/forgot-password` | ❌ Public | — | Request reset password |
| 8 | POST | `/auth/reset-password` | ❌ Public | — | Reset password dengan token |
| 9 | POST | `/auth/change-password` | ✅ JWT | — | Ganti password (user login) |
| 10 | GET | `/auth/me` | ✅ JWT | — | Get current user profile |

### Detail Per Endpoint

#### POST `/auth/register`
```
Request Body:
{
  "name": "string (2-100 chars)",
  "email": "string (valid email)",
  "password": "string (8-128 chars)"
}

Success Response (201):
{
  "success": true,
  "data": null,
  "message": "Registration successful. Please check your email for verification."
}

Error Response (409):
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "Email already registered"
  }
}
```

#### POST `/auth/verify-email`
```
Request Body:
{
  "token": "string (token dari email)"
}

Success (200): { "message": "Email verified successfully." }
Error (400): { "error": { "message": "Invalid or expired verification token" } }
```

#### POST `/auth/resend-verification`
```
Request Body:
{
  "email": "string (valid email)"
}

Success (200): { "message": "If the email is registered and unverified, a verification link has been sent." }
```

#### POST `/auth/login`
```
Request Body:
{
  "email": "string",
  "password": "string"
}

Success Response (200):
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "roles": ["admin"]
    }
  }
}
+ Set-Cookie: refreshToken=xxx; HttpOnly; Secure; SameSite=Strict; Path=/auth; Max-Age=604800

Error (401): { "error": { "message": "Invalid email or password" } }
Error (403): { "error": { "message": "Email not verified. Please check your email." } }
```

#### POST `/auth/refresh`
```
Request: Cookie refreshToken (automatic)

Success (200):
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...(new)"
  }
}
+ Set-Cookie: refreshToken=new_xxx; ...

Error (401): { "error": { "message": "Invalid or expired refresh token" } }
```

#### POST `/auth/logout`
```
Request: Authorization: Bearer <accessToken> + Cookie refreshToken

Success (200): { "message": "Logged out successfully." }
+ Set-Cookie: refreshToken=; Max-Age=0 (clear cookie)
```

#### POST `/auth/forgot-password`
```
Request Body:
{
  "email": "string"
}

Success (200): { "message": "If the email is registered, a password reset link has been sent." }
(Response SELALU sama, cegah user enumeration)
```

#### POST `/auth/reset-password`
```
Request Body:
{
  "token": "string (token dari email)",
  "newPassword": "string (8-128 chars)"
}

Success (200): { "message": "Password reset successfully. Please log in with your new password." }
Error (400): { "error": { "message": "Invalid or expired reset token" } }
```

#### POST `/auth/change-password`
```
Request: Authorization: Bearer <accessToken>
Request Body:
{
  "currentPassword": "string",
  "newPassword": "string (8-128 chars)"
}

Success (200): { "message": "Password changed successfully." }
Error (400): { "error": { "message": "Current password is incorrect" } }
```

#### GET `/auth/me`
```
Request: Authorization: Bearer <accessToken>

Success (200):
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "emailVerifiedAt": "2026-01-01T00:00:00.000Z",
    "isActive": true,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "roles": [
      { "id": 1, "name": "Admin", "code": "admin" }
    ],
    "permissions": [
      "product.view", "product.create", "product.update", "product.delete",
      "role.view", "role.create", "role.update", "role.delete", "role.assign"
    ]
  }
}
```

---

## 2. RBAC Endpoints

| # | Method | Path | Auth | Permission | Deskripsi |
|---|--------|------|------|------------|-----------|
| 1 | GET | `/roles` | ✅ JWT | `role.view` | List semua role |
| 2 | GET | `/roles/:id` | ✅ JWT | `role.view` | Detail role + permissions |
| 3 | POST | `/roles` | ✅ JWT | `role.create` | Buat role baru |
| 4 | PATCH | `/roles/:id` | ✅ JWT | `role.update` | Update role |
| 5 | DELETE | `/roles/:id` | ✅ JWT | `role.delete` | Hapus role |
| 6 | POST | `/roles/:id/permissions` | ✅ JWT | `role.assign` | Set permissions untuk role |
| 7 | GET | `/permissions` | ✅ JWT | `permission.view` | List semua permission |
| 8 | GET | `/permissions/:id` | ✅ JWT | `permission.view` | Detail permission |
| 9 | POST | `/users/:id/roles` | ✅ JWT | `user.manage` | Set roles untuk user |

### Detail Kunci

#### POST `/roles`
```
Request Body:
{
  "name": "Staff",
  "code": "staff",
  "description": "Standard staff access"
}

Success (201):
{
  "data": { "id": 1, "name": "Staff", "code": "staff", "description": "Standard staff access" }
}
```

#### POST `/roles/:id/permissions`
```
Request Body:
{
  "permissionIds": [1, 2, 3, 5]
}

Behavior: SET (replace) — permission yang tidak ada di list akan di-disconnect.

Success (200):
{
  "data": {
    "id": 1,
    "name": "Staff",
    "permissions": [
      { "id": 1, "code": "product.view" },
      { "id": 2, "code": "product.create" },
      { "id": 3, "code": "product.update" },
      { "id": 5, "code": "role.view" }
    ]
  }
}
```

#### POST `/users/:id/roles`
```
Request Body:
{
  "roleIds": [1, 2]
}

Behavior: SET (replace).

Success (200):
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "roles": [
      { "id": 1, "name": "Admin", "code": "admin" },
      { "id": 2, "name": "Staff", "code": "staff" }
    ]
  }
}
```

#### GET `/permissions`
```
Query Params:
  - module (optional): Filter by module name (e.g., "product", "role")
  - isActive (optional): Filter by active status (true/false)

Success (200):
{
  "data": [
    { "id": 1, "name": "Product View", "code": "product.view", "module": "product", "action": "view", "isActive": true },
    { "id": 2, "name": "Product Create", "code": "product.create", "module": "product", "action": "create", "isActive": true }
  ]
}
```

---

## 3. Master Resource Endpoints (Hasil Generator)

Contoh untuk modul `product`. Pattern yang sama berlaku untuk semua modul hasil generate.

| # | Method | Path | Auth | Permission | Deskripsi |
|---|--------|------|------|------------|-----------|
| 1 | GET | `/products` | ✅ JWT | `product.view` | List products (pagination) |
| 2 | GET | `/products/:id` | ✅ JWT | `product.view` | Detail product |
| 3 | POST | `/products` | ✅ JWT | `product.create` | Create product |
| 4 | PATCH | `/products/:id` | ✅ JWT | `product.update` | Update product |
| 5 | DELETE | `/products/:id` | ✅ JWT | `product.delete` | Delete product (soft) |
| 6 | POST | `/products/:id/images` | ✅ JWT | `product.update` | Add image (one-to-many) |
| 7 | DELETE | `/products/:id/images/:imageId` | ✅ JWT | `product.update` | Remove image |

### Detail Kunci

#### GET `/products` (List)
```
Query Params:
  - page: number (default: 1)
  - limit: number (default: 10, max: 100)
  - sort: "name" | "sku" | "price" | "createdAt" (default: "createdAt")
  - order: "asc" | "desc" (default: "desc")
  - search: string (search di name, sku)
  - status: "active" | "inactive"
  - categoryId: number

Success (200):
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Product A",
      "sku": "PRD-001",
      "price": 150000,
      "status": "active",
      "categoryId": 1,
      "category": { "id": 1, "name": "Electronics" },  // visibility: both → include
      "tags": [                                          // visibility: list → include
        { "id": 1, "name": "new" },
        { "id": 2, "name": "sale" }
      ]
      // images NOT included (visibility: detail)
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

#### GET `/products/:id` (Detail)
```
Success (200):
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Product A",
    "sku": "PRD-001",
    "price": 150000,
    "status": "active",
    "categoryId": 1,
    "category": { "id": 1, "name": "Electronics" },  // visibility: both → include
    // tags NOT included (visibility: list)
    "images": [                                        // visibility: detail → include
      { "id": 1, "url": "/uploads/img1.jpg", "alt": "Product front" },
      { "id": 2, "url": "/uploads/img2.jpg", "alt": "Product side" }
    ],
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-15T00:00:00.000Z"
  }
}
```

#### POST `/products`
```
Request Body:
{
  "name": "Product A",
  "sku": "PRD-001",
  "price": 150000,
  "status": "active",
  "categoryId": 1,          // many-to-one (wajib)
  "tagIds": [1, 2]          // many-to-many (opsional)
  // images TIDAK dikirim di sini — pakai endpoint terpisah
}

Success (201):
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Product A",
    "sku": "PRD-001",
    "price": 150000,
    "status": "active",
    "category": { "id": 1, "name": "Electronics" },
    "tags": [{ "id": 1, "name": "new" }, { "id": 2, "name": "sale" }]
  },
  "message": "Product created successfully"
}

Error (400): { "error": { "message": "Category with ID 999 not found" } }
Error (400): { "error": { "message": "Tags with IDs [98, 99] not found" } }
Error (409): { "error": { "message": "Product with SKU 'PRD-001' already exists" } }
```

#### PATCH `/products/:id`
```
Request Body (partial):
{
  "price": 200000,
  "tagIds": [1, 3]    // Replace tags: disconnect tag 2, connect tag 3
}

Success (200):
{
  "data": { ... updated product with new price and tags ... },
  "message": "Product updated successfully"
}
```

#### DELETE `/products/:id`
```
Success (200):
{
  "data": null,
  "message": "Product deleted successfully"
}

Behavior: Soft delete (set deletedAt = now), bukan hard delete.
```

#### POST `/products/:id/images`
```
Request Body:
{
  "url": "/uploads/img3.jpg",
  "alt": "Product back view"
}

Success (201):
{
  "data": {
    "id": 3,
    "productId": 1,
    "url": "/uploads/img3.jpg",
    "alt": "Product back view"
  },
  "message": "Image added successfully"
}

Error (404): { "error": { "message": "Product with ID 999 not found" } }
```

---

## 4. Global Error Responses

Berlaku untuk semua endpoint:

| Status | Code | Kapan |
|--------|------|-------|
| 400 | `VALIDATION_ERROR` | Input tidak valid (Zod validation) |
| 400 | `BAD_REQUEST` | Logic error (FK invalid, dll.) |
| 401 | `UNAUTHORIZED` | Tidak authenticated / token invalid |
| 403 | `FORBIDDEN` | Tidak punya permission |
| 404 | `NOT_FOUND` | Resource tidak ditemukan |
| 409 | `CONFLICT` | Duplikat (unique constraint) |
| 429 | `TOO_MANY_REQUESTS` | Rate limit exceeded |
| 500 | `INTERNAL_ERROR` | Server error (pesan generic di production) |

### Format Error

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email format" },
      { "field": "password", "message": "Must be at least 8 characters" }
    ]
  }
}
```

---

## 5. Common Headers

### Request Headers
```
Content-Type: application/json
Authorization: Bearer <accessToken>    (untuk endpoint yang butuh auth)
```

### Response Headers
```
Content-Type: application/json
X-Request-Id: <uuid>                   (opsional, untuk tracing)
X-Response-Time: <ms>                  (opsional, dari logging interceptor)
```
