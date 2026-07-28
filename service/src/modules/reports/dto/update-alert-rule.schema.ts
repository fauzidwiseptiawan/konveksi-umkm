import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateAlertRuleSchema = z.object({
  threshold: z.number({ required_error: "Threshold wajib diisi" }),
  targetRole: z.string().default("OWNER"),
  isEnabled: z.boolean().default(true),
});

export class UpdateAlertRuleDto extends createZodDto(UpdateAlertRuleSchema) {}
export type UpdateAlertRuleInput = z.infer<typeof UpdateAlertRuleSchema>;
