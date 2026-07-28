import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const CustomerSortField = z.enum([
  "name",
  "phone",
  "email",
  "createdAt",
  "updatedAt",
]);

export const QueryCustomerSchema = z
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
    sort: CustomerSortField.default("createdAt").describe(
      "Kolom pengurutan data",
    ),
    order: z
      .enum(["asc", "desc"])
      .default("desc")
      .describe("Arah pengurutan (asc: A-Z/terlama, desc: Z-A/terbaru)"),
    search: z
      .string()
      .optional()
      .describe("Pencarian berdasarkan nama, no hp, atau email pelanggan"),
    include: includeQuerySchema,
  })
  .strict();

export class QueryCustomerDto extends createZodDto(QueryCustomerSchema) {}
export type QueryCustomerInput = z.infer<typeof QueryCustomerSchema>;
