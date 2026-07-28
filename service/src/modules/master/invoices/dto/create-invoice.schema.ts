import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateInvoiceSchema = z
  .object({
    orderId: z.string().uuid(),
    dueAt: z.coerce.date().optional(),
    notes: z.string().max(2000).optional(),
  })
  .strict();

export class CreateInvoiceDto extends createZodDto(CreateInvoiceSchema) {}
export type CreateInvoiceInput = z.infer<typeof CreateInvoiceSchema>;
