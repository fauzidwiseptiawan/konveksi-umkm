import { z } from "zod";

export const CreateRoleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter"),
  code: z.string().min(2, "Kode role minimal 2 karakter").toLowerCase(),
  description: z.string().optional(),
  permissionCodes: z.array(z.string()).default([]),
});

export type CreateRoleDto = z.infer<typeof CreateRoleSchema>;
