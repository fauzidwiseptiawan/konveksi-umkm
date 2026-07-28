import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateOrderSchema = z
  .object({
    customerId: z.string().uuid().optional(),
    notes: z.string().max(2000).optional(),
  })
  .strict();

export class UpdateOrderDto extends createZodDto(UpdateOrderSchema) {}
export type UpdateOrderInput = z.infer<typeof UpdateOrderSchema>;
