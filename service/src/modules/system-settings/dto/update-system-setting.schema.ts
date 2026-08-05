import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateSystemSettingSchema = z
  .object({
    companyName: z
      .string()
      .min(2, "Company name must be at least 2 characters")
      .max(150)
      .optional(),
    npwp: z.string().max(50).nullable().optional(),
    phone: z.string().max(30).nullable().optional(),
    email: z.string().email("Invalid email").max(255).nullable().optional().or(z.literal("")),
    address: z.string().nullable().optional(),
    bankName: z.string().max(100).nullable().optional(),
    bankAccountNo: z.string().max(50).nullable().optional(),
    bankAccountName: z.string().max(100).nullable().optional(),
    invoiceNotes: z.string().nullable().optional(),
    websiteUrl: z.string().max(255).nullable().optional(),
    instagramUrl: z.string().max(255).nullable().optional(),
  })
  .partial();

export class UpdateSystemSettingDto extends createZodDto(UpdateSystemSettingSchema) {}
