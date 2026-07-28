import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const QueryReportSchema = z.object({
  startDate: z
    .string()
    .optional()
    .describe("Tanggal awal filter (format ISO: YYYY-MM-DD)"),
  endDate: z
    .string()
    .optional()
    .describe("Tanggal akhir filter (format ISO: YYYY-MM-DD)"),
  productId: z
    .string()
    .uuid()
    .optional()
    .describe("Filter spesifik ID Produk (UUID)"),
  customerId: z
    .string()
    .uuid()
    .optional()
    .describe("Filter spesifik ID Customer (UUID)"),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .default(10)
    .describe("Limit ranking data (misal 10 produk teratas)"),
});

export class QueryReportDto extends createZodDto(QueryReportSchema) {}
export type QueryReportInput = z.infer<typeof QueryReportSchema>;
