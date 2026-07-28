import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { CreateCustomerSchema } from "./create-customer.schema";

export const UpdateCustomerSchema = CreateCustomerSchema.partial();

export class UpdateCustomerDto extends createZodDto(UpdateCustomerSchema) {}
export type UpdateCustomerInput = z.infer<typeof UpdateCustomerSchema>;
