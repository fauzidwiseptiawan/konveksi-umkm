import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const QueryProductionLogSchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sort: z.enum(["createdAt", "stage", "status"]).default("createdAt"),
    order: z.enum(["asc", "desc"]).default("asc"),
    orderId: z.string().uuid().optional(),
    stage: z
      .enum([
        "SCREEN_PREP",
        "SETUP",
        "PRINTING",
        "CURING",
        "QC_CHECK",
        "PACKING",
      ])
      .optional(),
    status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"]).optional(),
    include: includeQuerySchema,
  })
  .strict();

export class QueryProductionLogDto extends createZodDto(
  QueryProductionLogSchema,
) {}
export type QueryProductionLogInput = z.infer<typeof QueryProductionLogSchema>;
