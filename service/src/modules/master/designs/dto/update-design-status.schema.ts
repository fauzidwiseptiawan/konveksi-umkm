import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateDesignStatusSchema = z
  .object({
    status: z.enum(["DRAFT", "SENT", "REVISION_REQUESTED", "APPROVED"]),
    notes: z.string().max(1000).optional(),
  })
  .strict();

export class UpdateDesignStatusDto extends createZodDto(
  UpdateDesignStatusSchema,
) {}
export type UpdateDesignStatusInput = z.infer<typeof UpdateDesignStatusSchema>;

// Schema untuk approve / request-revision via public token (customer akses)
export const CustomerReviewSchema = z
  .object({
    notes: z.string().max(1000).optional(),
  })
  .strict();

export class CustomerReviewDto extends createZodDto(CustomerReviewSchema) {}
export type CustomerReviewInput = z.infer<typeof CustomerReviewSchema>;
