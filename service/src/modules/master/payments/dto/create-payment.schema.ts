import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreatePaymentSchema = z
  .object({
    invoiceId: z.string().uuid(),
    amount: z.coerce.number().positive(),
    paymentMethod: z.enum(["CASH", "TRANSFER", "QRIS"]),
    type: z.enum(["DP", "PARTIAL", "FULL"]),
    paidAt: z.coerce.date().optional(),
    notes: z.string().max(1000).optional(),
  })
  .strict();

export class CreatePaymentDto extends createZodDto(CreatePaymentSchema) {}
export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
