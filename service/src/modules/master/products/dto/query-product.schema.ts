import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const ProductSortField = z.enum([
  "name",
  "sku",
  "price",
  "unit",
  "status",
  "createdAt",
  "updatedAt",
]);

export const QueryProductSchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .positive()
      .default(1)
      .describe("Nomor halaman (mulai dari 1)"),
    limit: z.coerce
      .number()
      .int()
      .positive()
      .max(100)
      .default(10)
      .describe("Jumlah data per halaman (maksimal 100)"),
    sort: ProductSortField.default("createdAt").describe(
      "Kolom pengurutan data",
    ),
    order: z
      .enum(["asc", "desc"])
      .default("desc")
      .describe("Arah pengurutan (asc/desc)"),
    search: z
      .string()
      .optional()
      .describe("Pencarian berdasarkan nama produk atau SKU"),
    status: z
      .enum(["ACTIVE", "INACTIVE"])
      .optional()
      .describe("Filter status produk (ACTIVE/INACTIVE)"),
    include: includeQuerySchema,
  })
  .strict();

export class QueryProductDto extends createZodDto(QueryProductSchema) {}
export type QueryProductInput = z.infer<typeof QueryProductSchema>;
