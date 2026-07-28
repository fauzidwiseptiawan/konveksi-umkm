import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const QueryDesignSchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    sort: z.enum(["createdAt", "updatedAt", "status"]).default("createdAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
    search: z.string().optional(),
    status: z
      .enum(["DRAFT", "SENT", "REVISION_REQUESTED", "APPROVED"])
      .optional(),
    orderId: z.string().uuid().optional(),
    include: includeQuerySchema,
  })
  .strict();

export class QueryDesignDto extends createZodDto(QueryDesignSchema) {}
export type QueryDesignInput = z.infer<typeof QueryDesignSchema>;
