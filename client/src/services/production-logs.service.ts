import { apiClient } from "./api-client";
import type {
  ProductionLog,
  ProductionLogsResponse,
  QueryProductionLogParams,
  UpdateProductionLogDto,
} from "@/types/entities/production-log.types";

export const productionLogsService = {
  async getProductionLogs(
    params?: QueryProductionLogParams
  ): Promise<ProductionLogsResponse> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });
    }
    const queryString = searchParams.toString();
    const url = queryString ? `/production-logs?${queryString}` : "/production-logs";

    const res = await apiClient<ProductionLog[]>(url);
    return {
      data: res.data ?? [],
      meta: res.meta ?? {
        page: 1,
        limit: 50,
        total: res.data?.length ?? 0,
        totalPages: 1,
      },
    };
  },

  async getProductionLogsByOrder(orderId: string): Promise<ProductionLog[]> {
    const res = await apiClient<ProductionLog[]>(`/production-logs/by-order/${orderId}`);
    return res.data ?? [];
  },

  async getProductionLogById(id: string): Promise<ProductionLog> {
    const res = await apiClient<ProductionLog>(`/production-logs/${id}`);
    return res.data;
  },

  async updateProductionLog(
    id: string,
    data: UpdateProductionLogDto
  ): Promise<ProductionLog> {
    const res = await apiClient<ProductionLog>(`/production-logs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return res.data;
  },
};
