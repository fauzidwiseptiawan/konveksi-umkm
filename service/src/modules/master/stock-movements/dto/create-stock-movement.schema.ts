import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateStockMovementSchema = z
  .object({
    rawMaterialId: z.string().uuid(),
    type: z.enum(["IN", "OUT", "WASTE"]),
    quantity: z.number().positive(),
    notes: z.string().max(500).optional(),
    movedAt: z.coerce.date().optional(),
  })
  .strict();

export class CreateStockMovementDto extends createZodDto(
  CreateStockMovementSchema,
) {}
export type CreateStockMovementInput = z.infer<
  typeof CreateStockMovementSchema
>;
