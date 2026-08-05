import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateUserSchema = z
  .object({
    name: z.string().min(2, "Nama minimal 2 karakter").max(100).optional(),
    email: z.string().email("Format email tidak valid").max(255).optional(),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128).optional().or(z.literal("")),
    phoneNumber: z.string().max(20).optional().or(z.literal("")),
    roleIds: z.preprocess((val) => {
      if (typeof val === "string") return [val];
      return val;
    }, z.array(z.string().uuid()).min(1, "Pilih minimal 1 role").optional()),
    isActive: z.preprocess((val) => {
      if (val === "true" || val === true) return true;
      if (val === "false" || val === false) return false;
      return undefined;
    }, z.boolean().optional()),
  })
  .partial();

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
