import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateProductionLogSchema = z
  .object({
    status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"]),
    staffId: z.string().uuid().optional(),
    notes: z.string().max(1000).optional(),
  })
  .strict();

export class UpdateProductionLogDto extends createZodDto(
  UpdateProductionLogSchema,
) {}
export type UpdateProductionLogInput = z.infer<
  typeof UpdateProductionLogSchema
>;
