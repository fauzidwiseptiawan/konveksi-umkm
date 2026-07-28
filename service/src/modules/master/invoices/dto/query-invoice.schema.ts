import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const InvoiceSortField = z.enum([
  "invoiceNumber",
  "issuedAt",
  "dueAt",
  "paidAt",
  "createdAt",
  "updatedAt",
]);

export const QueryInvoiceSchema = z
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
    sort: InvoiceSortField.default("createdAt").describe(
      "Kolom pengurutan data",
    ),
    order: z
      .enum(["asc", "desc"])
      .default("desc")
      .describe("Arah pengurutan (asc/desc)"),
    search: z
      .string()
      .optional()
      .describe(
        "Pencarian berdasarkan nomor faktur, nomor order, atau nama pelanggan",
      ),
    status: z
      .enum(["UNPAID", "PARTIAL_PAID", "PAID", "CANCELLED"])
      .optional()
      .describe("Filter status pembayaran faktur"),
    include: includeQuerySchema,
  })
  .strict();

export class QueryInvoiceDto extends createZodDto(QueryInvoiceSchema) {}
export type QueryInvoiceInput = z.infer<typeof QueryInvoiceSchema>;
