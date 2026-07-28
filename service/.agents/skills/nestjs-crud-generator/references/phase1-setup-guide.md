# Fase 1: Project Setup & Infrastructure Fundamentals — Panduan Komprehensif

Dokumen ini berisi panduan teknis mendalam untuk **Fase 1**, mencakup daftar tools/dependensi, struktur folder komprehensif, serta contoh kode lengkap infrastruktur dasar backend berbasis NestJS, Prisma 7, PostgreSQL, dan Zod.

---

## 1. Tools & Tech Stack

| Area | Tools / Library | Fungsi |
|---|---|---|
| Framework | `@nestjs/core`, `@nestjs/common` | Core Framework NestJS |
| CLI Tooling | `@nestjs/cli`, `pnpm` | Package manager & generator CLI |
| ORM & DB | `@prisma/client`, `prisma`, `@prisma/adapter-pg`, `pg` | Database ORM untuk PostgreSQL |
| Validation & DTO | `zod`, `nestjs-zod` | Schema validation & DTO integration |
| Configuration | `@nestjs/config` | Managing & validating `.env` variables |
| Middlewares | `cookie-parser` | Parsing HTTP-only cookies |
| Documentation | `@nestjs/swagger` | OpenAPI/Swagger interactive docs |

### Perintah Instalasi Dependensi (CLI)

```bash
# 1. Inisialisasi NestJS Project dengan pnpm
npx @nestjs/cli new nestjs-crud-starter --package-manager pnpm

# 2. Install Core Dependencies
pnpm add @nestjs/config @nestjs/swagger @prisma/client @prisma/adapter-pg pg zod nestjs-zod cookie-parser reflect-metadata rxjs

# 3. Install Dev Dependencies
pnpm add -D prisma @types/node @types/express @types/pg @types/cookie-parser typescript
```

---

## 2. Struktur Folder Komprehensif (Fase 1)

Berikut adalah struktur folder dasar yang dihasilkan dan disusun pada Fase 1:

```
nestjs-crud-starter/
├── prisma/
│   ├── schema.prisma            # Schema database Prisma
│   └── migrations/              # Migration history
├── prisma.config.ts             # Prisma 7 Datasource & Migration Config
├── src/
│   ├── common/                  # Infrastruktur Reusable Cross-Cutting
│   │   ├── constants/           # Constant global (mis: permission codes)
│   │   ├── filters/             # Exception Filters Global
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors/        # Interceptors Global
│   │   │   ├── logging.interceptor.ts
│   │   │   └── response.interceptor.ts
│   │   ├── interfaces/          # TypeScript Interfaces & Contracts
│   │   │   └── response.interface.ts
│   │   └── pipes/               # Custom Validation Pipes
│   │       └── zod-validation.pipe.ts
│   ├── config/                  # Environment Variable Configuration & Validation
│   │   ├── app.config.ts
│   │   └── env.schema.ts
│   ├── database/                # Database Connection Module
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── app.module.ts            # Root Application Module
│   └── main.ts                  # Application Entrypoint & Middleware Setup
├── .env                         # Environment variables
├── nest-cli.json
├── package.json
└── tsconfig.json
```

---

## 3. Detail Implementasi per Komponen

### A. Environment Configuration & Validation (`src/config/`)

#### 1. Schema Validation Env (`src/config/env.schema.ts`)
Menggunakan Zod untuk memastikan aplikasi gagal menyala (*fail-fast*) jika `.env` tidak valid.

```typescript
import { z } from 'zod';

export const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  APP_URL: z.string().url().default('http://localhost:3000'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 chars'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  MAIL_HOST: z.string().optional(),
  MAIL_PORT: z.coerce.number().optional(),
  MAIL_USER: z.string().optional(),
  MAIL_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),
});

export type EnvConfig = z.infer<typeof EnvSchema>;

export function validateEnv(config: Record<string, unknown>) {
  const result = EnvSchema.safeParse(config);
  if (!result.success) {
    console.error('❌ Invalid environment variables:', result.error.format());
    throw new Error('Invalid environment variables configuration');
  }
  return result.data;
}
```

#### 2. App Config Loader (`src/config/app.config.ts`)

```typescript
import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  url: process.env.APP_URL || 'http://localhost:3000',
}));
```

---

### B. Setup Database & Prisma 7 Driver Adapter (`src/database/`)

#### 1. Prisma Config (`prisma.config.ts`)

```typescript
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
```

#### 2. Prisma Service (`src/database/prisma.service.ts`)

Menggunakan `@prisma/adapter-pg` dan `pg.Pool` untuk kompatibilitas penuh Prisma 7 driver adapter.

```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

#### 3. Prisma Module (`src/database/prisma.module.ts`)

```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

---

### C. Standard Response & Interceptors (`src/common/`)

#### 1. Response Interface (`src/common/interfaces/response.interface.ts`)

```typescript
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  code: string;
  message: string;
  details?: Array<{ field?: string; message: string }>;
  timestamp: string;
  path: string;
}
```

#### 2. Response Interceptor (`src/common/interceptors/response.interceptor.ts`)

Menstandarkan semua response sukses menjadi format `{ success: true, data, message, meta }`.

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../interfaces/response.interface';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((res) => {
        if (res && typeof res === 'object' && ('data' in res || 'meta' in res)) {
          return {
            success: true,
            data: res.data ?? res,
            message: res.message ?? 'Success',
            meta: res.meta ?? undefined,
          };
        }

        return {
          success: true,
          data: res,
          message: 'Success',
        };
      }),
    );
  }
}
```

#### 3. Logging Interceptor (`src/common/interceptors/logging.interceptor.ts`)

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, url } = req;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const res = context.switchToHttp().getResponse();
        const statusCode = res.statusCode;
        const delay = Date.now() - now;
        this.logger.log(`${method} ${url} ${statusCode} - ${delay}ms`);
      }),
    );
  }
}
```

---

### D. Exception Filter & Validation Pipe

#### 1. Zod Validation Pipe (`src/common/pipes/zod-validation.pipe.ts`)

```typescript
import { ZodValidationPipe as BaseZodValidationPipe } from 'nestjs-zod';

export class ZodValidationPipe extends BaseZodValidationPipe {}
```

#### 2. Global Exception Filter (`src/common/filters/http-exception.filter.ts`)

Menangani `HttpException` dan `ZodValidationException` dengan format JSON error yang seragam.

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';
import { ApiErrorResponse } from '../interfaces/response.interface';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'An unexpected error occurred';
    let details: any[] | undefined = undefined;

    if (exception instanceof ZodValidationException) {
      status = HttpStatus.BAD_REQUEST;
      code = 'VALIDATION_ERROR';
      message = 'Validation failed';
      const zodError = exception.getZodError();
      details = zodError.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resObj = exceptionResponse as any;
        message = resObj.message || exception.message;
        code = resObj.error || this.getErrorCodeFromStatus(status);
        if (Array.isArray(resObj.message)) {
          details = resObj.message.map((msg: string) => ({ message: msg }));
          message = 'Validation error';
        }
      } else {
        message = exceptionResponse as string;
        code = this.getErrorCodeFromStatus(status);
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      this.logger.error(
        `Unhandled Exception: ${exception.message}`,
        exception.stack,
      );
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      statusCode: status,
      code,
      message,
      ...(details && { details }),
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(errorResponse);
  }

  private getErrorCodeFromStatus(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      default:
        return 'INTERNAL_ERROR';
    }
  }
}
```

---

### E. App Wiring & Main Entrypoint

#### 1. App Module (`src/app.module.ts`)

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { PrismaModule } from './database/prisma.module';
import { validateEnv } from './config/env.schema';
import appConfig from './config/app.config';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ZodValidationPipe } from './common/pipes/zod-validation.pipe';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      load: [appConfig],
    }),
    PrismaModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
```

#### 2. Main Entrypoint (`src/main.ts`)

```typescript
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { patchNestJsSwagger } from 'nestjs-zod';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;

  // Cookie Parser Middleware
  app.use(cookieParser());

  // CORS Config
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global Prefix
  app.setGlobalPrefix('api/v1');

  // Patch NestJS Swagger untuk integrasi Zod Schema
  patchNestJsSwagger();

  // Swagger OpenAPI Setup
  const config = new DocumentBuilder()
    .setTitle('NestJS CRUD Generator & Auth API')
    .setDescription('Backend Starter Kit + CRUD Generator System with RBAC & Auth')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port);
  logger.log(`🚀 Application running on: http://localhost:${port}/api/v1`);
  logger.log(`📚 Swagger documentation available at: http://localhost:${port}/docs`);
}
bootstrap();
```

---

## 4. Verifikasi & Output Fase 1

1. Menjalankan dev server:
   ```bash
   pnpm start:dev
   ```
2. Mengakses Swagger Docs: `http://localhost:3000/docs`
3. Memastikan output response berformat:
   ```json
   {
     "success": true,
     "data": { ... },
     "message": "Success"
   }
   ```
4. Memastikan error validation berformat:
   ```json
   {
     "success": false,
     "statusCode": 400,
     "code": "VALIDATION_ERROR",
     "message": "Validation failed",
     "details": [
       { "field": "email", "message": "Invalid email" }
     ],
     "timestamp": "2026-07-27T11:44:00.000Z",
     "path": "/api/v1/auth/login"
   }
   ```
