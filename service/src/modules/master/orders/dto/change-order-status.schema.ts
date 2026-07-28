import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const ChangeOrderStatusSchema = z
  .object({
    status: z.enum([
      "CONFIRMED",
      "DESIGN",
      "IN_PRODUCTION",
      "QC",
      "READY",
      "DELIVERED",
      "CANCELLED",
    ]),
    notes: z.string().max(500).optional(),
  })
  .strict();

export class ChangeOrderStatusDto extends createZodDto(
  ChangeOrderStatusSchema,
) {}
export type ChangeOrderStatusInput = z.infer<typeof ChangeOrderStatusSchema>;
