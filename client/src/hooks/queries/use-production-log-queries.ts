import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productionLogsService } from "@/services/production-logs.service";
import type {
  ProductionLog,
  ProductionLogsResponse,
  QueryProductionLogParams,
  UpdateProductionLogDto,
} from "@/types/entities/production-log.types";

export const productionLogKeys = {
  all: ["production-logs"] as const,
  lists: () => [...productionLogKeys.all, "list"] as const,
  list: (params?: QueryProductionLogParams) =>
    [...productionLogKeys.lists(), params] as const,
  byOrder: (orderId: string) =>
    [...productionLogKeys.all, "by-order", orderId] as const,
  details: () => [...productionLogKeys.all, "detail"] as const,
  detail: (id: string) => [...productionLogKeys.details(), id] as const,
};

export function useProductionLogs(params?: QueryProductionLogParams) {
  return useQuery<ProductionLogsResponse>({
    queryKey: productionLogKeys.list(params),
    queryFn: () => productionLogsService.getProductionLogs(params),
  });
}

export function useProductionLogsByOrder(orderId: string) {
  return useQuery<ProductionLog[]>({
    queryKey: productionLogKeys.byOrder(orderId),
    queryFn: () => productionLogsService.getProductionLogsByOrder(orderId),
    enabled: Boolean(orderId),
  });
}

export function useProductionLog(id: string) {
  return useQuery<ProductionLog>({
    queryKey: productionLogKeys.detail(id),
    queryFn: () => productionLogsService.getProductionLogById(id),
    enabled: Boolean(id),
  });
}

export function useUpdateProductionLog() {
  const queryClient = useQueryClient();

  return useMutation<
    ProductionLog,
    Error,
    { id: string; data: UpdateProductionLogDto }
  >({
    mutationFn: ({ id, data }) =>
      productionLogsService.updateProductionLog(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productionLogKeys.all });
      queryClient.invalidateQueries({ queryKey: productionLogKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
