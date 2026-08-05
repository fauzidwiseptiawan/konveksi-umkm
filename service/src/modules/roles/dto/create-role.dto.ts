import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateRoleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter").describe("Nama role (contoh: Manager Produksi)"),
  code: z.string().min(2, "Kode role minimal 2 karakter").toLowerCase().describe("Kode unik role (contoh: manager_produksi)"),
  description: z.string().optional().describe("Deskripsi wewenang role"),
  permissionCodes: z
    .array(z.string())
    .default([])
    .describe("Daftar kode permission yang ditugaskan ke role"),
});

export class CreateRoleDto extends createZodDto(CreateRoleSchema) {}
