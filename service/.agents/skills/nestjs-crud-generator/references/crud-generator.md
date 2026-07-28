# Generator CRUD Master Data — Spesifikasi Lengkap

## Overview

Generator CRUD membaca file metadata schema (JSON) dan menghasilkan modul NestJS lengkap termasuk controller, service, repository, Zod DTO, entity, dan permission registry entry. Generator mendukung relasi (many-to-one, many-to-many, one-to-many) dan kontrol visibilitas relasi per endpoint.

---

## Alur Proses Generator

```
1. Baca file metadata → schemas/<module>.schema.json
   ↓
2. Validasi:
   - Field types valid
   - Relation targets ada di Prisma schema
   - Konsistensi foreignKey / joinTable / mappedBy
   - Features.relations keys match dengan relations[].name
   ↓
3. Render template (Handlebars/ts-morph)
   ↓
4. Tulis file ke → src/modules/master/<module>/
   - <module>.module.ts
   - <module>.controller.ts
   - <module>.service.ts
   - <module>.repository.ts
   - dto/create-<module>.schema.ts
   - dto/update-<module>.schema.ts
   - dto/query-<module>.schema.ts
   - entities/<module>.entity.ts
   ↓
5. Update permission registry
   - Tambahkan entry ke common/constants/permission.constants.ts
   ↓
6. Post-process
   - Jalankan Prettier pada file hasil generate
   - Jalankan ESLint fix pada file hasil generate
```

---

## Format Metadata Schema

File: `schemas/<module>.schema.json`

### Struktur Root

```json
{
  "module": "string — nama modul (lowercase, singular)",
  "type": "crud",
  "entity": "string — nama entity (PascalCase)",
  "table": "string — nama tabel database (snake_case, plural)",
  "fields": [ ... ],
  "relations": [ ... ],
  "features": { ... },
  "permissions": ["view", "create", "update", "delete"]
}
```

### Field Definition

```json
{
  "name": "string — nama field (camelCase)",
  "type": "string | number | boolean | date | enum | text",
  "required": true,
  "unique": false,
  "default": "any — nilai default (opsional)",
  "values": ["string — hanya untuk type: enum"],
  "min": "number — untuk string: minLength, untuk number: min value",
  "max": "number — untuk string: maxLength, untuk number: max value"
}
```

**Mapping Type ke Zod:**

| Schema Type | Zod Schema | Prisma Type |
|-------------|-----------|-------------|
| `string` | `z.string()` | `String` |
| `number` | `z.number()` | `Int` atau `Float` |
| `boolean` | `z.boolean()` | `Boolean` |
| `date` | `z.coerce.date()` | `DateTime` |
| `enum` | `z.enum([...values])` | `enum` (Prisma) |
| `text` | `z.string()` | `String @db.Text` |

**Mapping Validasi ke Zod:**

| Schema Property | Zod Method |
|----------------|-----------|
| `required: true` | field wajib (tanpa `.optional()`) |
| `required: false` | `.optional()` |
| `unique: true` | Tidak ada efek di Zod (dihandle di Prisma/DB level) |
| `min` (string) | `.min(value)` |
| `max` (string) | `.max(value)` |
| `min` (number) | `.min(value)` |
| `max` (number) | `.max(value)` |
| `default` | `.default(value)` |

### Relation Definition

```json
{
  "name": "string — nama relasi (camelCase, sesuai Prisma relation name)",
  "type": "many-to-one | many-to-many | one-to-many",
  "target": "string — nama entity target (PascalCase, harus ada di Prisma schema)",
  "foreignKey": "string — untuk many-to-one: nama FK column (camelCase)",
  "joinTable": "string — untuk many-to-many: nama tabel pivot (snake_case)",
  "mappedBy": "string — untuk one-to-many: nama FK column di target entity",
  "required": "boolean — hanya untuk many-to-one",
  "mode": "connect | connect-disconnect | separate-endpoint"
}
```

**Mode per Tipe Relasi:**

| Tipe | Mode | Penjelasan |
|------|------|-----------|
| many-to-one | `connect` | DTO terima `foreignKey` (ID), service pakai `{ connect: { id } }` |
| many-to-many | `connect-disconnect` | DTO terima `targetIds[]`, service pakai `{ connect/set }` |
| one-to-many | `separate-endpoint` | TIDAK ada di DTO utama, generate endpoint terpisah |

### Features Definition

```json
{
  "pagination": true,
  "filter": true,
  "sort": true,
  "softDelete": true,
  "relations": {
    "<relationName>": {
      "visibility": "both | list | detail | none"
    }
  }
}
```

---

## Kontrol Visibilitas Relasi

Setiap relasi punya field `visibility` yang menentukan kapan relasi di-include di response:

| Nilai | `findAll()` (list) | `findById()` (detail) |
|-------|-------------------|----------------------|
| `both` | ✅ Include | ✅ Include |
| `list` | ✅ Include | ❌ Tidak include |
| `detail` | ❌ Tidak include | ✅ Include |
| `none` | ❌ Tidak include | ❌ Tidak include |

### Generated `buildInclude()` Helper

Generator membuat method helper di service:

```typescript
private buildInclude(context: 'list' | 'detail'): Record<string, boolean> {
  // Generated dari features.relations config
  const config: Record<string, string> = {
    category: 'both',
    tags: 'list',
    images: 'detail',
  };

  const include: Record<string, boolean> = {};
  for (const [relation, visibility] of Object.entries(config)) {
    switch (visibility) {
      case 'both':
        include[relation] = true;
        break;
      case 'list':
        include[relation] = context === 'list';
        break;
      case 'detail':
        include[relation] = context === 'detail';
        break;
      case 'none':
        include[relation] = false;
        break;
}
  return include;
}
```

### Standar Eager Loading (Default Include Relations)

Secara default di semua modul yang memiliki entitas berelasi, response endpoint (`findAll`, `findById`, `create`, `update`) mengembalikan struktur relasi lengkap (*Default Eager Loading*) tanpa memerlukan parameter query filter tambahan dari client:

1. **Service / Repository Standard**:
   - Mendefinisikan konstanta default `include` pada layer service/repository (misalnya `DEFAULT_<MODULE>_INCLUDE`).
   - Menyertakan relasi bertingkat (*nested relations*) seperti `customer`, `items.product`, `invoice`, `design.revisions`, `productionLogs`, `payments`, `roles.permissions`.
2. **Penggunaan pada Method Query**:
   - Method `findAll` dan `findById` menggunakan konstanta `include` default ini.
   - Method `create` dan `update` menerima parameter opsional `include?: Prisma.<Entity>Include` dan menggunakan `default include` jika tidak diberikan.

---

## Generated File Specifications

### 1. Module (`<module>.module.ts`)

```typescript
import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductRepository } from './product.repository';

@Module({
  controllers: [ProductController],
  providers: [ProductService, ProductRepository],
  exports: [ProductService],
})
export class ProductModule {}
```

### 2. Controller (`<module>.controller.ts`)

```typescript
@ApiTags('Products')
@Controller('products')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProductController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @Permissions('product.view')
  @ApiOperation({ summary: 'List all products' })
  async findAll(@Query() query: QueryProductDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('product.view')
  @ApiOperation({ summary: 'Get product by ID' })
  async findById(@Param('id', ParseIntPipe) id: number) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions('product.create')
  @ApiOperation({ summary: 'Create product' })
  async create(@Body() dto: CreateProductDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Permissions('product.update')
  @ApiOperation({ summary: 'Update product' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('product.delete')
  @ApiOperation({ summary: 'Delete product' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.delete(id);
  }
}
```

### 3. Service (`<module>.service.ts`)

Service berisi business logic. Lihat `examples/product.service.ts` untuk contoh lengkap.

**Pattern utama:**
- `findAll(query)` — pagination, filter, sort, `buildInclude('list')`
- `findById(id)` — include relasi sesuai `buildInclude('detail')`
- `create(dto)` — validasi FK relasi, `connect` untuk relasi, return detail
- `update(id, dto)` — validasi FK, `connect`/`set` untuk relasi
- `delete(id)` — soft delete (set `deletedAt = now`) atau hard delete

### 4. Repository (`<module>.repository.ts`)

```typescript
@Injectable()
export class ProductRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(args: Prisma.ProductFindManyArgs) {
    return this.prisma.product.findMany(args);
  }

  async count(where: Prisma.ProductWhereInput) {
    return this.prisma.product.count({ where });
  }

  async findById(id: number, include?: Prisma.ProductInclude) {
    return this.prisma.product.findUnique({ where: { id }, include });
  }

  async create(data: Prisma.ProductCreateInput, include?: Prisma.ProductInclude) {
    return this.prisma.product.create({ data, include });
  }

  async update(id: number, data: Prisma.ProductUpdateInput, include?: Prisma.ProductInclude) {
    return this.prisma.product.update({ where: { id }, data, include });
  }

  async delete(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
```

### 5. Create DTO (`dto/create-<module>.schema.ts`)

Lihat `examples/create-product.schema.ts` untuk contoh lengkap.

**Rules:**
- Gunakan `.strict()` di Zod schema
- many-to-one → tambahkan `foreignKey` sebagai `z.number().int()`
- many-to-many → tambahkan `targetIds` sebagai `z.array(z.number().int()).optional()`
- one-to-many → TIDAK ditambahkan di DTO ini

### 6. Update DTO (`dto/update-<module>.schema.ts`)

```typescript
import { CreateProductSchema } from './create-product.schema';

export const UpdateProductSchema = CreateProductSchema.partial().strict();
export type UpdateProductDto = z.infer<typeof UpdateProductSchema>;
```

### 7. Query DTO (`dto/query-<module>.schema.ts`)

```typescript
export const QueryProductSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sort: z.enum(['name', 'sku', 'price', 'createdAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
  // Filter fields (generated dari fields yang sesuai)
  status: z.enum(['active', 'inactive']).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
}).strict();
```

---

## CLI Interface

### Command

```bash
pnpm generate:crud <module> [options]
```

### Options

| Flag | Default | Deskripsi |
|------|---------|-----------|
| `--soft-delete` | `false` | Aktifkan soft delete (tambahkan `deletedAt` column) |
| `--pagination` | `true` | Aktifkan pagination di list endpoint |
| `--filter` | `true` | Aktifkan filter di list endpoint |
| `--sort` | `true` | Aktifkan sort di list endpoint |

### Contoh

```bash
# Generate dari metadata schema
pnpm generate:crud product

# Generate dengan override soft-delete
pnpm generate:crud product --soft-delete

# Generate tanpa pagination
pnpm generate:crud customer --no-pagination
```

### CLI Script (`tools/generator/crud.generator.ts`)

```typescript
import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';

interface GeneratorConfig {
  module: string;
  entity: string;
  table: string;
  fields: FieldConfig[];
  relations: RelationConfig[];
  features: FeaturesConfig;
  permissions: string[];
}

async function generateCrud(moduleName: string, overrides?: Partial<FeaturesConfig>) {
  // 1. Baca metadata schema
  const schemaPath = path.resolve(`schemas/${moduleName}.schema.json`);
  const config: GeneratorConfig = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));

  // 2. Apply overrides dari CLI flags
  if (overrides) {
    config.features = { ...config.features, ...overrides };
  }

  // 3. Validasi
  validateSchema(config);
  await validateRelationTargets(config.relations);

  // 4. Generate files
  const outputDir = path.resolve(`src/modules/master/${moduleName}`);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(path.join(outputDir, 'dto'), { recursive: true });
  fs.mkdirSync(path.join(outputDir, 'entities'), { recursive: true });

  const templates = loadTemplates();
  for (const [templateName, template] of Object.entries(templates)) {
    const output = template(config);
    const fileName = resolveFileName(templateName, moduleName);
    fs.writeFileSync(path.join(outputDir, fileName), output);
  }

  // 5. Update permission registry
  updatePermissionRegistry(config.module, config.permissions);

  // 6. Post-process
  await runPrettier(outputDir);
  await runEslintFix(outputDir);

  console.log(`✅ Module "${moduleName}" generated successfully at ${outputDir}`);
}
```

---

## Validasi Foreign Key di Runtime

Generator harus menghasilkan validasi FK di service layer:

```typescript
// Generated service — validasi FK sebelum create/update
async create(dto: CreateProductDto) {
  // Validasi many-to-one: categoryId harus ada
  if (dto.categoryId) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) {
      throw new BadRequestException(`Category with ID ${dto.categoryId} not found`);
    }
  }

  // Validasi many-to-many: semua tagIds harus ada
  if (dto.tagIds?.length) {
    const validTags = await this.prisma.tag.findMany({
      where: { id: { in: dto.tagIds } },
      select: { id: true },
    });
    if (validTags.length !== dto.tagIds.length) {
      const validIds = validTags.map(t => t.id);
      const invalidIds = dto.tagIds.filter(id => !validIds.includes(id));
      throw new BadRequestException(`Tags with IDs [${invalidIds.join(', ')}] not found`);
    }
  }

  // Proceed with create
  return this.repository.create({
    name: dto.name,
    sku: dto.sku,
    price: dto.price,
    status: dto.status,
    category: { connect: { id: dto.categoryId } },
    tags: dto.tagIds?.length
      ? { connect: dto.tagIds.map(id => ({ id })) }
      : undefined,
  }, this.buildInclude('detail'));
}
```

---

## Soft Delete Implementation

Jika `features.softDelete = true`:

1. **Prisma schema:** tambahkan `deletedAt DateTime?` ke model
2. **Repository `delete()`:** gunakan `update({ deletedAt: new Date() })` bukan `delete()`
3. **Repository `findAll()`:** selalu tambahkan `where: { deletedAt: null }` secara default
4. **Repository `findById()`:** selalu tambahkan `where: { id, deletedAt: null }`
5. **Opsional:** endpoint untuk restore (`PATCH /products/:id/restore`)

```typescript
// Soft delete filter di repository
async findAll(args: Prisma.ProductFindManyArgs) {
  return this.prisma.product.findMany({
    ...args,
    where: {
      ...args.where,
      deletedAt: null, // Selalu filter yang belum dihapus
    },
  });
}
```

---

## Pagination Implementation

```typescript
// Service
async findAll(query: QueryProductDto) {
  const { page, limit, sort, order, search, ...filters } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...this.buildFilters(filters),
    ...(search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ],
    } : {}),
  };

  const [data, total] = await Promise.all([
    this.repository.findAll({
      where,
      include: this.buildInclude('list'),
      orderBy: { [sort]: order },
      skip,
      take: limit,
    }),
    this.repository.count(where),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
```

---

## One-to-Many: Endpoint Terpisah

Untuk relasi one-to-many (contoh: `Product → ProductImage`), generator membuat endpoint terpisah:

```typescript
// Di product.controller.ts — endpoint tambahan
@Post(':id/images')
@Permissions('product.update')
@ApiOperation({ summary: 'Add image to product' })
async addImage(
  @Param('id', ParseIntPipe) productId: number,
  @Body() dto: CreateProductImageDto,
) {
  return this.service.addImage(productId, dto);
}

@Delete(':id/images/:imageId')
@Permissions('product.update')
@ApiOperation({ summary: 'Remove image from product' })
async removeImage(
  @Param('id', ParseIntPipe) productId: number,
  @Param('imageId', ParseIntPipe) imageId: number,
) {
  return this.service.removeImage(productId, imageId);
}
```

**Catatan:** Nested create di payload utama (`POST /products` dengan images array) belum diimplementasi di v1. Alasan: butuh transaksi + orphan cleanup yang lebih rawan bug. Akan dipertimbangkan di v1.1.
