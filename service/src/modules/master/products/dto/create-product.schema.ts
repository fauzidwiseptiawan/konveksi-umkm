import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateProductSchema = z
  .object({
    name: z.string().min(1).max(150),
    sku: z.string().min(1).max(50),
    price: z.number().min(0),
    unit: z.string().min(1).max(20),
    description: z.string().max(2000).optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  })
  .strict();

export class CreateProductDto extends createZodDto(CreateProductSchema) {}
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
