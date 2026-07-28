import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const MarkInvoicePaidSchema = z
  .object({
    paymentMethod: z.string().min(1).max(50),
    paidAt: z.coerce.date().optional(),
    notes: z.string().max(1000).optional(),
  })
  .strict();

export class MarkInvoicePaidDto extends createZodDto(MarkInvoicePaidSchema) {}
export type MarkInvoicePaidInput = z.infer<typeof MarkInvoicePaidSchema>;
