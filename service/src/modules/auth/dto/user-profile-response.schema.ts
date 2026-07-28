import { z } from "zod";
import { createZodDto } from "nestjs-zod";

const RoleSchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string(),
  description: z.string().nullable(),
});

export const UserProfileResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  emailVerifiedAt: z.date().nullable(),
  isActive: z.boolean(),
  avatarUrl: z
    .string()
    .nullable()
    .describe(
      "Full URL path to the user's avatar image (e.g. http://localhost:3000/uploads/avatars/avatar-xxx.png)",
    ),
  phoneNumber: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  roles: z.array(RoleSchema),
  permissions: z.array(z.string()),
});

export class UserProfileResponseDto extends createZodDto(
  UserProfileResponseSchema,
) {}
