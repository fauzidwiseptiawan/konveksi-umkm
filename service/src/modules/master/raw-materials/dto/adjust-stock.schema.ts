import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const AdjustStockSchema = z
  .object({
    delta: z.number().refine((v) => v !== 0, {
      message: "Delta tidak boleh 0",
    }),
    note: z.string().min(1).max(500),
  })
  .strict();

export class AdjustStockDto extends createZodDto(AdjustStockSchema) {}
export type AdjustStockInput = z.infer<typeof AdjustStockSchema>;
