import type { PaginationMeta } from "@/types/api.types";
import type {
  CreatePaymentInput,
  Payment,
  PaymentQueryParams,
} from "@/types/entities/invoice.types";
import { apiClient } from "./api-client";

const BASE = "/payments";

export interface PaymentListResponse {
  data: Payment[];
  meta: PaginationMeta;
}

export const paymentService = {
  getAll: (params?: PaymentQueryParams) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });
    }
    const qs = searchParams.toString();
    const url = qs ? `${BASE}?${qs}` : BASE;
    return apiClient<PaymentListResponse>(url);
  },

  getById: (id: string) => apiClient<Payment>(`${BASE}/${id}`),

  create: (data: FormData | CreatePaymentInput) =>
    apiClient<Payment>(BASE, {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiClient<{ message: string }>(`${BASE}/${id}`, {
      method: "DELETE",
    }),
};
