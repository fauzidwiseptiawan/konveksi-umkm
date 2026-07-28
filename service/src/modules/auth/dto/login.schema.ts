import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const LoginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  })
  .strict();

export class LoginDto extends createZodDto(LoginSchema) {}
