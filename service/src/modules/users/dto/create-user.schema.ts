import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateUserSchema = z
  .object({
    name: z.string().min(2, "Nama minimal 2 karakter").max(100),
    email: z.string().email("Format email tidak valid").max(255),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
    phoneNumber: z.string().max(20).optional().or(z.literal("")),
    roleIds: z.preprocess((val) => {
      if (typeof val === "string") return [val];
      return val;
    }, z.array(z.string().uuid()).min(1, "Pilih minimal 1 role")),
    isActive: z.preprocess((val) => {
      if (val === "true" || val === true) return true;
      if (val === "false" || val === false) return false;
      return true;
    }, z.boolean().default(true)),
  })
  .strict();

export class CreateUserDto extends createZodDto(CreateUserSchema) {}
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
