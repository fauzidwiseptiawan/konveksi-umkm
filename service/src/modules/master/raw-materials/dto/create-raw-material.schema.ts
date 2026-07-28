import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateRawMaterialSchema = z
  .object({
    name: z.string().min(1).max(150),
    code: z.string().min(1).max(50),
    unit: z.string().min(1).max(20),
    stock: z.number().min(0).default(0),
    minStock: z.number().min(0).default(0),
    description: z.string().max(2000).optional(),
  })
  .strict();

export class CreateRawMaterialDto extends createZodDto(
  CreateRawMaterialSchema,
) {}
export type CreateRawMaterialInput = z.infer<typeof CreateRawMaterialSchema>;
