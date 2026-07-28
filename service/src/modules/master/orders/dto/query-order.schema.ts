import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const OrderSortField = z.enum([
  "orderNumber",
  "totalAmount",
  "orderedAt",
  "deliveredAt",
  "createdAt",
  "updatedAt",
]);

export const QueryOrderSchema = z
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
    sort: OrderSortField.default("createdAt").describe("Kolom pengurutan data"),
    order: z
      .enum(["asc", "desc"])
      .default("desc")
      .describe("Arah pengurutan (asc/desc)"),
    search: z
      .string()
      .optional()
      .describe("Pencarian berdasarkan nomor order atau nama pelanggan"),
    status: z
      .enum([
        "PENDING",
        "CONFIRMED",
        "DESIGN",
        "IN_PRODUCTION",
        "QC",
        "READY",
        "DELIVERED",
        "CANCELLED",
      ])
      .optional()
      .describe("Filter status order"),
    customerId: z
      .string()
      .uuid()
      .optional()
      .describe("Filter order berdasarkan ID pelanggan (UUID)"),
    startDate: z.coerce
      .date()
      .optional()
      .describe("Tanggal awal rentang filter order (YYYY-MM-DD)"),
    endDate: z.coerce
      .date()
      .optional()
      .describe("Tanggal akhir rentang filter order (YYYY-MM-DD)"),
    include: includeQuerySchema,
  })
  .strict();

export class QueryOrderDto extends createZodDto(QueryOrderSchema) {}
export type QueryOrderInput = z.infer<typeof QueryOrderSchema>;
