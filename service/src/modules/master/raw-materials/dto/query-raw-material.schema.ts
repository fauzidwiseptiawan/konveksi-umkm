import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const RawMaterialSortField = z.enum([
  "name",
  "code",
  "unit",
  "stock",
  "minStock",
  "createdAt",
  "updatedAt",
]);

export const QueryRawMaterialSchema = z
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
    sort: RawMaterialSortField.default("createdAt").describe(
      "Kolom pengurutan data",
    ),
    order: z
      .enum(["asc", "desc"])
      .default("desc")
      .describe("Arah pengurutan (asc/desc)"),
    search: z
      .string()
      .optional()
      .describe("Pencarian berdasarkan nama atau kode barang baku"),
    lowStock: z.coerce
      .boolean()
      .optional()
      .describe(
        "Filter khusus barang baku yang stoknya di bawah minimum (true)",
      ),
    include: includeQuerySchema,
  })
  .strict();

export class QueryRawMaterialDto extends createZodDto(QueryRawMaterialSchema) {}
export type QueryRawMaterialInput = z.infer<typeof QueryRawMaterialSchema>;
