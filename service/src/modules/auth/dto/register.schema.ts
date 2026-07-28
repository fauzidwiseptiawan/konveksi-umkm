import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const RegisterSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128),
  })
  .strict();

export class RegisterDto extends createZodDto(RegisterSchema) {}
