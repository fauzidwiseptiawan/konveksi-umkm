# Standar Keamanan — Security Standards

## Overview

Dokumen ini mendefinisikan semua standar keamanan yang harus dipatuhi di seluruh project. Setiap fitur auth, RBAC, dan generated module harus mengikuti aturan ini tanpa kecuali.

---

## 1. Password Hashing

### Library: `argon2`

```typescript
import * as argon2 from 'argon2';

// Hash password
const hash = await argon2.hash(password, {
  type: argon2.argon2id,   // Tipe paling aman (kombinasi argon2i + argon2d)
  memoryCost: 65536,        // 64 MB (default)
  timeCost: 3,              // 3 iterasi (default)
  parallelism: 4,           // 4 thread
});

// Verify password
const isValid = await argon2.verify(hash, password);
```

### Aturan

- **TIDAK PERNAH** simpan atau log password plaintext
- **TIDAK PERNAH** kirim password hash di response API
- Gunakan `argon2id` (bukan `argon2i` atau `argon2d`)
- Password minimal 8 karakter, maksimal 128 karakter (cegah DoS via argon2)

---

## 2. JWT Token

### Access Token

| Property | Nilai |
|----------|-------|
| Algorithm | HS256 (atau RS256 jika multi-service) |
| Expiry | 15 menit |
| Storage (client) | Memory / Authorization header |
| Payload | `{ sub, email, iat, exp }` |

**JANGAN masukkan data sensitif di JWT payload** (password, token lain, dll.)

### Refresh Token

| Property | Nilai |
|----------|-------|
| Format | Random bytes, bukan JWT |
| Expiry | 7 hari |
| Storage (client) | HTTP-only secure cookie |
| Storage (server) | Hash (SHA-256) di tabel `refresh_tokens` |
| Rotation | Ya — setiap kali dipakai, token lama direvoke, buat baru |

### Token Generation

```typescript
import * as crypto from 'crypto';

// Generate random token (untuk refresh, verification, reset)
function generateToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

// Hash token untuk storage (SHA-256)
function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
```

### Aturan Token

1. **Refresh token WAJIB rotating** — setiap kali dipakai, yang lama direvoke
2. **Refresh token disimpan sebagai hash** — bukan plaintext
3. **Jika refresh token yang sudah revoked dipakai lagi** → indikasi theft → revoke SEMUA refresh token user tersebut (security measure)
4. **Access token TIDAK disimpan di server** — stateless, validasi cukup verifikasi signature + expiry
5. **Secret keys minimal 32 karakter** dan berbeda untuk access vs refresh

---

## 3. Cookie Configuration

```typescript
const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,          // Tidak bisa diakses JavaScript (cegah XSS)
  secure: true,            // Hanya dikirim via HTTPS (set false untuk dev lokal)
  sameSite: 'strict',      // Cegah CSRF
  path: '/auth',           // Hanya dikirim untuk path /auth/*
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
};
```

**Aturan:**
- `httpOnly: true` — **WAJIB**, mencegah XSS mengambil token
- `secure: true` — aktifkan di production, bisa false di dev
- `sameSite: 'strict'` — perlindungan CSRF paling ketat
- `path: '/auth'` — minimasi exposure cookie

---

## 4. Input Validation (Zod)

### Aturan Umum

1. **Semua DTO menggunakan Zod** (bukan class-validator)
2. **Semua schema menggunakan `.strict()`** — menolak field yang tidak dikenal
3. **Validasi di level controller** via `ZodValidationPipe` (NestJS pipe)
4. **Validasi relasi FK di level service** — cek keberadaan record sebelum `connect`

### Contoh Validasi Ketat

```typescript
// DTO dengan validasi ketat
export const RegisterSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .trim(),
  email: z.string()
    .email('Invalid email format')
    .toLowerCase()
    .trim(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
}).strict(); // Tolak field tidak dikenal
```

### Validasi FK Relasi

```typescript
// Di service layer — validasi sebelum Prisma connect
async create(dto: CreateProductDto) {
  // Validasi categoryId exists
  const category = await this.prisma.category.findUnique({
    where: { id: dto.categoryId },
  });
  if (!category) {
    throw new BadRequestException(`Category with ID ${dto.categoryId} not found`);
  }

  // Jangan biarkan Prisma throw error mentah:
  // ❌ PrismaClientKnownRequestError: Foreign key constraint failed
  // ✅ BadRequestException: Category with ID 999 not found
}
```

---

## 5. Rate Limiting

### Endpoint yang Wajib di-Rate Limit

| Endpoint | Limit | Key |
|----------|-------|-----|
| `POST /auth/login` | 5x / menit | IP + email |
| `POST /auth/forgot-password` | 3x / menit | IP + email |
| `POST /auth/resend-verification` | 3x / menit | IP + email |
| `POST /auth/register` | 10x / menit | IP |

### Implementasi (NestJS Throttler)

```typescript
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

// Di app.module.ts
@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,    // 60 detik window
      limit: 10,  // 10 request per window (default)
    }),
  ],
})

// Di controller — custom rate limit per endpoint
@Throttle({ default: { limit: 5, ttl: 60000 } })
@Post('login')
async login(@Body() dto: LoginDto) { ... }
```

### Dengan Redis (Opsional, untuk Multi-Instance)

```typescript
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';

ThrottlerModule.forRoot({
  storage: new ThrottlerStorageRedisService(redisUrl),
  ttl: 60,
  limit: 10,
}),
```

---

## 6. CORS Configuration

```typescript
// main.ts
app.enableCors({
  origin: [
    'http://localhost:3000',     // Dev frontend
    'https://yourdomain.com',   // Production frontend
  ],
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,            // Penting untuk cookie
  maxAge: 86400,                // 24 jam cache preflight
});
```

**Aturan:**
- **JANGAN gunakan `origin: '*'`** — selalu whitelist
- `credentials: true` **WAJIB** jika pakai cookie
- Jika `credentials: true`, `origin` **TIDAK BOLEH** `'*'`

---

## 7. Prevent User Enumeration

Endpoint yang rawan user enumeration:

### Forgot Password
```typescript
// Response SELALU SAMA, apakah email terdaftar atau tidak
return { message: 'If the email is registered, a password reset link has been sent.' };
```

### Resend Verification
```typescript
return { message: 'If the email is registered and unverified, a verification link has been sent.' };
```

### Login
```typescript
// JANGAN bedakan "email not found" vs "wrong password"
throw new UnauthorizedException('Invalid email or password');
```

### Register
```typescript
// Ini boleh return 409 Conflict karena user perlu tahu email sudah terdaftar
// untuk flow UX yang baik
throw new ConflictException('Email already registered');
```

---

## 8. Token Security Checklist

### Email Verification Token
- [x] Single-use (set `used_at` setelah dipakai)
- [x] Expire 24 jam
- [x] Disimpan sebagai hash di DB
- [x] Cek `used_at IS NULL` sebelum proses
- [x] Cek `expires_at > now` sebelum proses

### Password Reset Token
- [x] Single-use (set `used_at` setelah dipakai)
- [x] Expire 1 jam
- [x] Disimpan sebagai hash di DB
- [x] Cek `used_at IS NULL` sebelum proses
- [x] Cek `expires_at > now` sebelum proses
- [x] Setelah reset, revoke SEMUA refresh token user

### Refresh Token
- [x] Disimpan sebagai hash di DB
- [x] Rotating (setiap pakai → revoke lama, buat baru)
- [x] Expire 7 hari
- [x] Dikirim via HTTP-only secure cookie
- [x] Cek `revoked_at IS NULL` sebelum proses

---

## 9. Default-Deny Authorization

```
Endpoint TANPA decorator @Permissions() → butuh auth minimal (JWT valid)
Endpoint DENGAN @Permissions('x.y') → butuh auth + permission 'x.y'
Endpoint publik (tanpa guard) → HANYA untuk: /auth/login, /auth/register, /auth/verify-email, /auth/forgot-password, /auth/reset-password
```

**Implementasi:**
- Pasang `JwtAuthGuard` sebagai **global guard** (semua endpoint butuh auth by default)
- Buat decorator `@Public()` untuk menandai endpoint yang tidak butuh auth
- `PermissionsGuard` hanya aktif jika ada decorator `@Permissions()`

```typescript
// main.ts atau app.module.ts
@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,      // Global: semua endpoint butuh auth
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,  // Global: cek permission jika ada decorator
    },
  ],
})

// decorators/public.decorator.ts
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// Di JwtAuthGuard
canActivate(context: ExecutionContext) {
  const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
    context.getHandler(),
    context.getClass(),
  ]);
  if (isPublic) return true;
  return super.canActivate(context);
}
```

---

## 10. Error Response Security

**JANGAN expose detail internal:**

```typescript
// ❌ SALAH — expose detail Prisma
catch (error) {
  throw new InternalServerErrorException(error.message);
}

// ✅ BENAR — pesan generic + log internal
catch (error) {
  this.logger.error('Failed to create product', error.stack);
  throw new InternalServerErrorException('An unexpected error occurred');
}
```

**JANGAN expose stack trace di production:**

```typescript
// http-exception.filter.ts
const response = {
  success: false,
  error: {
    code: errorCode,
    message: exception.message,
    // Stack trace HANYA di development
    ...(process.env.NODE_ENV === 'development' && { stack: exception.stack }),
  },
};
```
