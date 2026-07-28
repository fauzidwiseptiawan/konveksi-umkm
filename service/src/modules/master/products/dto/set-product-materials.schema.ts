import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpsertProductMaterialSchema = z
  .object({
    rawMaterialId: z.string().uuid(),
    quantity: z.number().positive(),
    unit: z.string().min(1).max(20),
    notes: z.string().max(500).optional(),
  })
  .strict();

export const SetProductMaterialsSchema = z
  .object({
    materials: z.array(UpsertProductMaterialSchema).min(1),
  })
  .strict();

export class SetProductMaterialsDto extends createZodDto(
  SetProductMaterialsSchema,
) {}
export type SetProductMaterialsInput = z.infer<
  typeof SetProductMaterialsSchema
>;
