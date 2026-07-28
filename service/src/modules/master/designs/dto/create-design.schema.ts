import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateDesignSchema = z
  .object({
    orderId: z.string().uuid(),
    notes: z.string().max(1000).optional(),
  })
  .strict();

export class CreateDesignDto extends createZodDto(CreateDesignSchema) {}
export type CreateDesignInput = z.infer<typeof CreateDesignSchema>;
