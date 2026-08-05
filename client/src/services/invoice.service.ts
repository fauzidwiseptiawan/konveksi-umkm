import type { ListQueryParams, PaginationMeta } from "@/types/api.types";
import type {
  CreateInvoiceInput,
  Invoice,
  InvoiceQueryParams,
  MarkInvoicePaidInput,
} from "@/types/entities/invoice.types";
import { apiClient } from "./api-client";

const BASE = "/invoices";

export interface InvoiceListResponse {
  data: Invoice[];
  meta: PaginationMeta;
}

export const invoiceService = {
  getAll: (params?: InvoiceQueryParams) => {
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
    return apiClient<InvoiceListResponse>(url);
  },

  getById: (id: string) => apiClient<Invoice>(`${BASE}/${id}`),

  create: (data: CreateInvoiceInput) =>
    apiClient<Invoice>(BASE, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  markAsPaid: (id: string, data: MarkInvoicePaidInput) =>
    apiClient<Invoice>(`${BASE}/${id}/mark-paid`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  cancel: (id: string) =>
    apiClient<Invoice>(`${BASE}/${id}/cancel`, {
      method: "PATCH",
    }),
};
