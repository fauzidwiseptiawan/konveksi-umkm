import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateProfileSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100)
      .optional(),
    phoneNumber: z
      .string()
      .max(20, "Phone number must be at most 20 characters")
      .optional(),
  })
  .strict();

export class UpdateProfileDto extends createZodDto(UpdateProfileSchema) {}
