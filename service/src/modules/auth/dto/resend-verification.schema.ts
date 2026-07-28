import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const ResendVerificationSchema = z
  .object({
    email: z.string().email("Invalid email address"),
  })
  .strict();

export class ResendVerificationDto extends createZodDto(
  ResendVerificationSchema,
) {}
