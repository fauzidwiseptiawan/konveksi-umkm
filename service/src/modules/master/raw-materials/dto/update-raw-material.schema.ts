import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { CreateRawMaterialSchema } from "./create-raw-material.schema";

export const UpdateRawMaterialSchema =
  CreateRawMaterialSchema.partial().strict();

export class UpdateRawMaterialDto extends createZodDto(
  UpdateRawMaterialSchema,
) {}
export type UpdateRawMaterialInput = z.infer<typeof UpdateRawMaterialSchema>;
