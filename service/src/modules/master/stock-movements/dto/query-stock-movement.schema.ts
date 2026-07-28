import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { includeQuerySchema } from "../../../../common/schemas/include-query.schema";

export const QueryStockMovementSchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    sort: z.enum(["movedAt", "createdAt", "quantity"]).default("movedAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
    search: z.string().optional(),
    type: z.enum(["IN", "OUT", "WASTE"]).optional(),
    rawMaterialId: z.string().uuid().optional(),
    orderId: z.string().uuid().optional(),
    include: includeQuerySchema,
  })
  .strict();

export class QueryStockMovementDto extends createZodDto(
  QueryStockMovementSchema,
) {}
export type QueryStockMovementInput = z.infer<typeof QueryStockMovementSchema>;
