import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { paymentService } from "@/services/payment.service";
import type {
  CreatePaymentInput,
  PaymentQueryParams,
} from "@/types/entities/invoice.types";
import { invoiceKeys } from "./use-invoice-queries";

export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (params?: PaymentQueryParams) =>
    [...paymentKeys.lists(), params] as const,
};

export function usePayments(params?: PaymentQueryParams) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: async () => {
      const res = await paymentService.getAll(params);
      return res.data;
    },
  });
}

export function useCreatePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: FormData | CreatePaymentInput) => {
      const res = await paymentService.create(data);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.lists() });
      qc.invalidateQueries({ queryKey: invoiceKeys.lists() });
    },
  });
}

export function useDeletePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await paymentService.delete(id);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.lists() });
      qc.invalidateQueries({ queryKey: invoiceKeys.lists() });
    },
  });
}
