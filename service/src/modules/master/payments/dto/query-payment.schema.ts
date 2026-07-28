import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const QueryPaymentSchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    sort: z.enum(["paidAt", "createdAt", "amount"]).default("paidAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
    invoiceId: z.string().uuid().optional(),
    type: z.enum(["DP", "PARTIAL", "FULL"]).optional(),
    paymentMethod: z.enum(["CASH", "TRANSFER", "QRIS"]).optional(),
    include: includeQuerySchema,
  })
  .strict();

export class QueryPaymentDto extends createZodDto(QueryPaymentSchema) {}
export type QueryPaymentInput = z.infer<typeof QueryPaymentSchema>;
