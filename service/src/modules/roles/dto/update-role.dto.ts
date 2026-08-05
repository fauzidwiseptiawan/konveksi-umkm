import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateRoleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter").optional().describe("Nama role baru"),
  description: z.string().optional().describe("Deskripsi wewenang role baru"),
  permissionCodes: z
    .array(z.string())
    .optional()
    .describe("Daftar kode permission baru yang ditugaskan ke role"),
});

export class UpdateRoleDto extends createZodDto(UpdateRoleSchema) {}
