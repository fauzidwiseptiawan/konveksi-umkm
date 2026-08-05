import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ordersService } from "@/services/orders.service";
import type { ListQueryParams } from "@/types/api.types";
import type {
  ChangeOrderStatusInput,
  CreateOrderInput,
  Order,
} from "@/types/entities/order.types";
import { productionLogKeys } from "./use-production-log-queries";

export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params?: ListQueryParams) => [...orderKeys.lists(), params] as const,
  detail: (id: string) => [...orderKeys.all, "detail", id] as const,
};

export function useOrders(params?: ListQueryParams) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: async () => {
      const res = await ordersService.getAll(params);
      const rawData = res.data;
      if (Array.isArray(rawData)) return rawData;
      if (rawData && Array.isArray((rawData as any).data)) {
        return (rawData as any).data as Order[];
      }
      return [] as Order[];
    },
    staleTime: 60 * 1000,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: async () => {
      const res = await ordersService.getById(id);
      return res.data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOrderInput) => ordersService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: productionLogKeys.all });
    },
  });
}

export function useChangeOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: ChangeOrderStatusInput;
    }) => ordersService.changeStatus(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: productionLogKeys.all });
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ordersService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: productionLogKeys.all });
    },
  });
}
