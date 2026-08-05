import { createCrudQueries } from "./use-crud-queries";
import type {
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "@/types/entities/customer.types";

const customerCrudQueries = createCrudQueries<
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput
>("customers");

export const customerKeys = customerCrudQueries.queryKeys;

export const useCustomers = customerCrudQueries.useList;
export const useCustomer = customerCrudQueries.useDetail;
export const useCreateCustomer = customerCrudQueries.useCreate;
export const useUpdateCustomer = customerCrudQueries.useUpdate;
export const useDeleteCustomer = customerCrudQueries.useDelete;
export const customerService = customerCrudQueries.service;
