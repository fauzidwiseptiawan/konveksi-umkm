import type { ListQueryParams } from "@/types/api.types";
import type {
  ChangeOrderStatusInput,
  CreateOrderInput,
  Order,
} from "@/types/entities/order.types";

import { apiClient } from "./api-client";

export const ordersService = {
  getAll: async (params?: ListQueryParams) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });
    }
    const queryString = searchParams.toString();
    const url = queryString ? `/orders?${queryString}` : "/orders";
    return apiClient<Order[]>(url);
  },

  getById: async (id: string) => {
    return apiClient<Order>(`/orders/${id}`);
  },

  create: async (data: CreateOrderInput) => {
    return apiClient<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: Partial<CreateOrderInput>) => {
    return apiClient<Order>(`/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  changeStatus: async (id: string, input: ChangeOrderStatusInput) => {
    return apiClient<Order>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  delete: async (id: string) => {
    return apiClient<{ message: string }>(`/orders/${id}`, {
      method: "DELETE",
    });
  },
};
