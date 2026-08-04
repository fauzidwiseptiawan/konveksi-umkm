import { z } from "zod";

export const UpdateRoleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter").optional(),
  description: z.string().optional(),
  permissionCodes: z.array(z.string()).optional(),
});

export type UpdateRoleDto = z.infer<typeof UpdateRoleSchema>;
