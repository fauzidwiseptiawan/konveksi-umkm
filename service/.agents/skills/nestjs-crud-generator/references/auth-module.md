# Modul Autentikasi — Spesifikasi Lengkap

## Overview

Modul autentikasi menyediakan 10 endpoint untuk mengelola identity dan session user. Menggunakan JWT (access token short-lived + refresh token rotating long-lived) dengan penyimpanan di HTTP-only secure cookie.

---

## Flow Detail Per Fitur

### 1. Register (`POST /auth/register`)

```
Client → POST /auth/register { name, email, password }
  ↓
Controller: validasi DTO (Zod)
  ↓
Service:
  1. Cek apakah email sudah terdaftar → jika ya, return 409 Conflict
  2. Hash password dengan argon2
  3. Simpan user ke DB dengan status unverified (email_verified_at = null)
  4. Generate token verifikasi (crypto.randomBytes)
  5. Hash token, simpan ke tabel email_verification_tokens (expire 24 jam)
  6. Kirim email berisi link: {APP_URL}/auth/verify-email?token={plaintext_token}
  ↓
Response: 201 { message: "Registration successful. Please check your email." }
```

**Zod Schema:**
```typescript
export const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
}).strict();
```

### 2. Verify Email (`POST /auth/verify-email`)

```
Client → POST /auth/verify-email { token }
  ↓
Service:
  1. Hash token yang diterima
  2. Cari di email_verification_tokens:
     - token_hash cocok
     - expires_at > now
     - used_at IS NULL
  3. Jika tidak ditemukan/invalid → 400 Bad Request
  4. Set user.email_verified_at = now
  5. Set token.used_at = now (single-use)
  ↓
Response: 200 { message: "Email verified successfully." }
```

### 3. Resend Verification (`POST /auth/resend-verification`)

```
Client → POST /auth/resend-verification { email }
  ↓
Service:
  1. Cari user by email
  2. Jika tidak ditemukan ATAU sudah verified → response TETAP SAMA (cegah enumeration)
  3. Jika ada dan belum verified:
     - Invalidasi token lama (set used_at = now)
     - Generate token baru
     - Kirim email
  ↓
Response: 200 { message: "If the email is registered and unverified, a verification link has been sent." }
```

**Catatan:** Rate limit wajib — 5x/menit per IP+email.

### 4. Login (`POST /auth/login`)

```
Client → POST /auth/login { email, password }
  ↓
Service:
  1. Cari user by email → jika tidak ada, return 401
  2. Verifikasi password dengan argon2.verify → jika salah, return 401
  3. Cek email_verified_at → jika null, return 403 "Email not verified"
  4. Cek is_active → jika false, return 403 "Account disabled"
  5. Generate access token JWT (payload: { sub: userId, email, roles, permissions })
     - Expire: 15 menit
  6. Generate refresh token (crypto.randomBytes)
     - Hash refresh token, simpan ke tabel refresh_tokens (expire 7 hari)
  7. Set refresh token ke HTTP-only secure cookie
  ↓
Response: 200 {
  accessToken: "eyJ...",
  user: { id, name, email, roles: [...] }
}
+ Set-Cookie: refreshToken=xxx; HttpOnly; Secure; SameSite=Strict; Path=/auth/refresh; Max-Age=604800
```

**Penting:**
- Error message login harus generic: "Invalid email or password" (jangan bedakan email tidak ditemukan vs password salah)
- Rate limit wajib — 5x/menit per IP+email

### 5. Refresh Token (`POST /auth/refresh`)

```
Client → POST /auth/refresh (refresh token dari cookie)
  ↓
Service:
  1. Ambil refresh token dari cookie
  2. Hash token, cari di DB:
     - token_hash cocok
     - expires_at > now
     - revoked_at IS NULL
  3. Jika tidak valid → 401 Unauthorized + hapus cookie
  4. ROTATING REFRESH TOKEN:
     a. Revoke token lama (set revoked_at = now)
     b. Generate refresh token baru
     c. Hash dan simpan token baru ke DB
     d. Update cookie dengan token baru
  5. Generate access token baru
  ↓
Response: 200 { accessToken: "eyJ..." }
+ Set-Cookie: refreshToken=new_xxx; ...
```

**Alur Rotation:**
```
Token A (valid) → client kirim → server revoke A → server buat Token B → kirim ke client
Token A (revoked) → jika client kirim lagi → server tolak → paksa re-login
```

### 6. Logout (`POST /auth/logout`)

```
Client → POST /auth/logout (butuh auth)
  ↓
Service:
  1. Ambil refresh token dari cookie
  2. Hash token, cari di DB
  3. Set revoked_at = now
  4. Hapus cookie (Set-Cookie dengan Max-Age=0)
  ↓
Response: 200 { message: "Logged out successfully." }
```

### 7. Forgot Password (`POST /auth/forgot-password`)

```
Client → POST /auth/forgot-password { email }
  ↓
Service:
  1. Cari user by email
  2. Response SELALU SAMA (cegah user enumeration), APAPUN hasilnya
  3. Jika user ditemukan:
     - Invalidasi semua reset token lama user ini
     - Generate token reset (crypto.randomBytes)
     - Hash token, simpan ke password_reset_tokens (expire 1 jam)
     - Kirim email berisi link: {APP_URL}/auth/reset-password?token={plaintext_token}
  ↓
Response: 200 { message: "If the email is registered, a password reset link has been sent." }
```

**Catatan:** Rate limit wajib.

### 8. Reset Password (`POST /auth/reset-password`)

```
Client → POST /auth/reset-password { token, newPassword }
  ↓
Service:
  1. Hash token yang diterima
  2. Cari di password_reset_tokens:
     - token_hash cocok
     - expires_at > now
     - used_at IS NULL
  3. Jika tidak valid → 400 Bad Request
  4. Hash password baru (argon2)
  5. Update user.password_hash
  6. Set token.used_at = now (single-use)
  7. REVOKE SEMUA refresh token user (paksa re-login semua sesi)
  ↓
Response: 200 { message: "Password reset successfully. Please log in with your new password." }
```

### 9. Change Password (`POST /auth/change-password`)

```
Client → POST /auth/change-password { currentPassword, newPassword } (butuh auth)
  ↓
Service:
  1. Ambil user dari JWT (req.user)
  2. Verifikasi currentPassword dengan argon2.verify → jika salah, return 400
  3. Validasi newPassword !== currentPassword (opsional)
  4. Hash password baru (argon2)
  5. Update user.password_hash
  6. Opsional: revoke semua refresh token KECUALI sesi saat ini
  ↓
Response: 200 { message: "Password changed successfully." }
```

### 10. Me / Profile (`GET /auth/me`)

```
Client → GET /auth/me (butuh auth)
  ↓
Service:
  1. Ambil userId dari JWT
  2. Query user + roles + permissions dari DB
  3. Build daftar permission efektif (gabungan semua role)
  ↓
Response: 200 {
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  emailVerifiedAt: "2026-01-01T00:00:00Z",
  roles: [
    { id: 1, name: "Admin", code: "admin" }
  ],
  permissions: [
    "product.view",
    "product.create",
    "product.update",
    "product.delete",
    "role.view"
  ]
}
```

---

## JWT Token Payload

### Access Token

```typescript
interface JwtPayload {
  sub: number;         // userId
  email: string;
  iat: number;         // issued at
  exp: number;         // expiration (15 min)
}
```

**Catatan:** Di v1, permission TIDAK di-cache di JWT payload (selalu query real-time dari DB via guard). Ini lebih aman tapi sedikit lebih lambat. Jika perlu optimasi, bisa di-cache ke JWT/Redis di fase lanjut.

### Refresh Token

- **Bukan JWT** — gunakan `crypto.randomBytes(64).toString('hex')`
- Disimpan sebagai hash (SHA-256) di database
- Dikirim via HTTP-only cookie, bukan di response body

---

## JWT Strategy Implementation

```typescript
// strategies/jwt.strategy.ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('JWT_ACCESS_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    return { userId: payload.sub, email: payload.email };
  }
}

// strategies/jwt-refresh.strategy.ts
@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.refreshToken,
      ]),
      secretOrKey: configService.get('JWT_REFRESH_SECRET'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    const refreshToken = req.cookies?.refreshToken;
    return { userId: payload.sub, refreshToken };
  }
}
```

**Catatan:** Refresh token sebenarnya bukan JWT — di implementasi, baca langsung dari cookie tanpa strategy. Strategy hanya dipakai jika refresh token juga JWT. Pilih pendekatan yang konsisten.

---

## Environment Variables (Auth)

```env
# JWT
JWT_ACCESS_SECRET=your-access-secret-min-32-chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret-min-32-chars
JWT_REFRESH_EXPIRES_IN=7d

# Email
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=noreply@example.com
MAIL_PASS=your-email-password
MAIL_FROM="App Name <noreply@example.com>"

# App
APP_URL=http://localhost:3000
```

---

## Cookie Configuration

```typescript
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/auth',          // Hanya dikirim untuk path /auth/*
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari dalam ms
};
```
