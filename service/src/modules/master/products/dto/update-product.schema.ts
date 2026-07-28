import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { CreateProductSchema } from "./create-product.schema";

export const UpdateProductSchema = CreateProductSchema.partial().strict();

export class UpdateProductDto extends createZodDto(UpdateProductSchema) {}
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
