import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateCustomerSchema = z.object({
  name: z.string().min(1, "Nama pelanggan wajib diisi").max(150),
  phone: z.string().min(5, "Nomor telepon minimal 5 karakter").max(20),
  email: z
    .string()
    .email("Format email tidak valid")
    .optional()
    .or(z.literal(""))
    .transform((val) => (val === "" ? undefined : val)),
  address: z
    .string()
    .max(1000)
    .optional()
    .or(z.literal(""))
    .transform((val) => (val === "" ? undefined : val)),
  npwp: z
    .string()
    .max(30)
    .optional()
    .or(z.literal(""))
    .transform((val) => (val === "" ? undefined : val)),
  notes: z
    .string()
    .max(2000)
    .optional()
    .or(z.literal(""))
    .transform((val) => (val === "" ? undefined : val)),
});

export class CreateCustomerDto extends createZodDto(CreateCustomerSchema) {}
export type CreateCustomerInput = z.infer<typeof CreateCustomerSchema>;
