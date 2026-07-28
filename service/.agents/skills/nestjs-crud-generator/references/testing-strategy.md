# Strategi Testing — Spesifikasi Lengkap

## Overview

Strategi testing terdiri dari 3 level:
1. **Unit Test** — test service (business logic) secara isolasi
2. **Integration Test** — test controller + guard menggunakan Supertest
3. **E2E Test** — test flow lengkap end-to-end

---

## 1. Unit Test

### Fokus
- Setiap **Service** di-test secara isolasi
- Repository di-mock (tidak akses DB asli)
- Fokus ke business rule, bukan data access

### Pattern

```typescript
// product.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service';
import { ProductRepository } from './product.repository';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('ProductService', () => {
  let service: ProductService;
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: ProductRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    repository = module.get(ProductRepository);
  });

  describe('findById', () => {
    it('should return product when found', async () => {
      const mockProduct = { id: 1, name: 'Test Product', sku: 'TST-001' };
      repository.findById.mockResolvedValue(mockProduct);

      const result = await service.findById(1);

      expect(result).toEqual(mockProduct);
      expect(repository.findById).toHaveBeenCalledWith(1, expect.any(Object));
    });

    it('should throw NotFoundException when product not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create product with valid data', async () => {
      const dto = { name: 'New Product', sku: 'NEW-001', price: 100, categoryId: 1 };
      const mockCreated = { id: 1, ...dto };
      repository.create.mockResolvedValue(mockCreated);

      const result = await service.create(dto);

      expect(result).toEqual(mockCreated);
    });

    it('should throw BadRequestException when categoryId is invalid', async () => {
      const dto = { name: 'New Product', sku: 'NEW-001', price: 100, categoryId: 999 };
      // Mock: category not found → should throw

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });
  });
});
```

### Contoh Unit Test Auth

```typescript
// auth.service.spec.ts
describe('AuthService', () => {
  describe('login', () => {
    it('should reject login if email not verified', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        passwordHash: hashedPassword,
        emailVerifiedAt: null,  // <-- belum verified
        isActive: true,
      };
      userRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'test@example.com', password: 'password' })
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject login with wrong password', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        passwordHash: await argon2.hash('correctPassword'),
        emailVerifiedAt: new Date(),
        isActive: true,
      };
      userRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'test@example.com', password: 'wrongPassword' })
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should return tokens on successful login', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        passwordHash: await argon2.hash('password123'),
        emailVerifiedAt: new Date(),
        isActive: true,
      };
      userRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await service.login({ email: 'test@example.com', password: 'password123' });

      expect(result.accessToken).toBeDefined();
      expect(result.user.email).toBe('test@example.com');
    });
  });
});
```

### Yang Harus Di-Test di Unit Test

| Service | Test Cases |
|---------|-----------|
| AuthService | Login valid, login email belum verified, login password salah, login akun nonaktif |
| AuthService | Register email baru, register email duplikat |
| AuthService | Refresh token valid, refresh token expired, refresh token revoked |
| AuthService | Reset password token valid, token expired, token already used |
| ProductService | Create valid, create FK invalid, findAll pagination, findById not found |
| RoleService | Create valid, create code duplikat, delete role masih dipakai user |

---

## 2. Integration Test

### Fokus
- Test controller endpoint via HTTP (Supertest)
- Test guard behavior (auth + permission)
- Menggunakan test database PostgreSQL

### Setup

```typescript
// test/helpers/setup.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/database/prisma.service';

export async function createTestApp(): Promise<{
  app: INestApplication;
  prisma: PrismaService;
}> {
  const module: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = module.createNestApplication();
  // Apply same pipes, filters, interceptors as main.ts
  await app.init();

  const prisma = module.get<PrismaService>(PrismaService);

  return { app, prisma };
}

export async function cleanDatabase(prisma: PrismaService) {
  // Hapus data test dalam urutan yang benar (relasi)
  await prisma.auditLog.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.emailVerificationToken.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
}
```

### Contoh Integration Test

```typescript
// test/auth/auth.e2e-spec.ts
import * as request from 'supertest';
import { createTestApp, cleanDatabase } from '../helpers/setup';

describe('AuthController (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  afterAll(async () => {
    await cleanDatabase(prisma);
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('should register a new user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password123!',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.message).toContain('Registration successful');
        });
    });

    it('should reject duplicate email', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Test User 2',
          email: 'test@example.com',
          password: 'Password123!',
        })
        .expect(409);
    });

    it('should reject invalid email format', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Test User',
          email: 'not-an-email',
          password: 'Password123!',
        })
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    it('should reject login before email verification', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Password123!',
        })
        .expect(403);
    });
  });
});
```

### Contoh Guard Integration Test

```typescript
// test/products/product-permission.e2e-spec.ts
describe('ProductController (permission guard)', () => {
  let app: INestApplication;
  let viewerToken: string;   // User dengan role viewer (hanya product.view)
  let staffToken: string;    // User dengan role staff (product.view + create + update)

  beforeAll(async () => {
    // Setup: buat user dengan role berbeda
    // ...setup code...
  });

  it('should allow viewer to GET /products', () => {
    return request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${viewerToken}`)
      .expect(200);
  });

  it('should deny viewer to POST /products (403)', () => {
    return request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ name: 'Test', sku: 'T-001', price: 100, categoryId: 1 })
      .expect(403);
  });

  it('should allow staff to POST /products', () => {
    return request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ name: 'Test', sku: 'T-001', price: 100, categoryId: 1 })
      .expect(201);
  });

  it('should deny unauthenticated request (401)', () => {
    return request(app.getHttpServer())
      .get('/products')
      .expect(401);
  });
});
```

---

## 3. E2E Test (Full Flow)

### Skenario Utama

Satu skenario yang mentest flow lengkap dari awal sampai akhir:

```typescript
// test/e2e/full-flow.e2e-spec.ts
describe('Full Flow E2E', () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshTokenCookie: string;

  beforeAll(async () => {
    // Setup app + seed database
  });

  // Step 1: Register
  it('1. should register new user', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'E2E User', email: 'e2e@example.com', password: 'E2ePass123!' });

    expect(res.status).toBe(201);
  });

  // Step 2: Verify email (bypass — langsung set di DB untuk test)
  it('2. should verify email', async () => {
    // Ambil token dari DB, atau langsung set emailVerifiedAt
    await prisma.user.update({
      where: { email: 'e2e@example.com' },
      data: { emailVerifiedAt: new Date() },
    });
  });

  // Step 3: Login
  it('3. should login successfully', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'e2e@example.com', password: 'E2ePass123!' });

    expect(res.status).toBe(200);
    accessToken = res.body.data.accessToken;
    refreshTokenCookie = res.headers['set-cookie'][0];
  });

  // Step 4: Access profile
  it('4. should access profile', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('e2e@example.com');
  });

  // Step 5: Access protected resource
  it('5. should access products (with permission)', async () => {
    // Assign role dengan permission product.view terlebih dahulu
    const res = await request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
  });

  // Step 6: Refresh token
  it('6. should refresh access token', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', refreshTokenCookie);

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    accessToken = res.body.data.accessToken;
  });

  // Step 7: Logout
  it('7. should logout', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', refreshTokenCookie);

    expect(res.status).toBe(200);
  });

  // Step 8: Verify logged out
  it('8. should reject refresh after logout', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', refreshTokenCookie);

    expect(res.status).toBe(401);
  });
});
```

---

## 4. Test Database Configuration

```env
# .env.test
DATABASE_URL="postgresql://user:password@localhost:5432/generator_crud_test?schema=public"
JWT_ACCESS_SECRET=test-access-secret-32-chars-long
JWT_REFRESH_SECRET=test-refresh-secret-32-chars-long
```

```json
// package.json scripts
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "test:db:setup": "dotenv -e .env.test -- prisma migrate deploy",
    "test:db:reset": "dotenv -e .env.test -- prisma migrate reset --force"
  }
}
```

---

## 5. Jest Configuration

```typescript
// jest.config.ts (unit tests)
export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.(t|j)s$': 'ts-jest' },
  collectCoverageFrom: ['**/*.(t|j)s', '!**/*.module.ts', '!main.ts'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
};

// test/jest-e2e.json (e2e tests)
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": { "^.+\\.(t|j)s$": "ts-jest" }
}
```

---

## 6. Coverage Targets

| Metric | Target |
|--------|--------|
| Statements | ≥ 80% |
| Branches | ≥ 70% |
| Functions | ≥ 80% |
| Lines | ≥ 80% |

**Prioritas coverage:**
1. Service layer (business logic) → target 90%+
2. Guard & interceptor → target 80%+
3. Controller (thin) → target 70%+ (kebanyakan delegation)
4. Repository (thin) → target 50%+ (kebanyakan Prisma call)

---

## 7. Test Checklist per Modul

### Auth Module
- [ ] Register: valid, duplikat email, validasi input
- [ ] Login: valid, email belum verified, password salah, akun nonaktif
- [ ] Refresh: valid, token expired, token revoked
- [ ] Logout: valid
- [ ] Forgot password: email terdaftar, email tidak terdaftar (response sama)
- [ ] Reset password: token valid, token expired, token used
- [ ] Change password: valid, password lama salah
- [ ] Me: authenticated, unauthenticated

### RBAC Module
- [ ] CRUD role: create, read, update, delete, code duplikat
- [ ] Assign permission ke role: valid, permission ID invalid
- [ ] Assign role ke user: valid, role ID invalid
- [ ] Guard: user dengan permission → 200, tanpa permission → 403, tanpa auth → 401

### Generated Module (Product)
- [ ] CRUD: create, read list, read detail, update, delete
- [ ] Relasi: categoryId valid/invalid, tagIds valid/invalid
- [ ] Visibility: list endpoint tidak include detail-only relasi
- [ ] Soft delete: delete sets deletedAt, findAll excludes deleted
- [ ] Pagination: page/limit, sort, filter, search
