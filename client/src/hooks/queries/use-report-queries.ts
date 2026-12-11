import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reportsService } from "@/services/reports.service";
import type { QueryReportParams, UpdateAlertRuleInput } from "@/types/entities/report.types";

export const reportKeys = {
  all: ["reports"] as const,
  executive: (params?: QueryReportParams) => [...reportKeys.all, "executive", params] as const,
  production: (params?: QueryReportParams) => [...reportKeys.all, "production", params] as const,
  inventory: (params?: QueryReportParams) => [...reportKeys.all, "inventory", params] as const,
  sales: (params?: QueryReportParams) => [...reportKeys.all, "sales", params] as const,
  financial: (params?: QueryReportParams) => [...reportKeys.all, "financial", params] as const,
  alerts: () => [...reportKeys.all, "alerts"] as const,
};

export function useExecutiveDashboard(params?: QueryReportParams) {
  return useQuery({
    queryKey: reportKeys.executive(params),
    queryFn: async () => {
      const res = await reportsService.getExecutiveDashboard(params);
      return res.data;
    },
  });
}

export function useProductionReport(params?: QueryReportParams) {
  return useQuery({
    queryKey: reportKeys.production(params),
    queryFn: async () => {
      const res = await reportsService.getProductionReport(params);
      return res.data;
    },
  });
}

export function useInventoryReport(params?: QueryReportParams) {
  return useQuery({
    queryKey: reportKeys.inventory(params),
    queryFn: async () => {
      const res = await reportsService.getInventoryReport(params);
      return res.data;
    },
  });
}

export function useSalesReport(params?: QueryReportParams) {
  return useQuery({
    queryKey: reportKeys.sales(params),
    queryFn: async () => {
      const res = await reportsService.getSalesReport(params);
      return res.data;
    },
  });
}

export function useFinancialReport(params?: QueryReportParams) {
  return useQuery({
    queryKey: reportKeys.financial(params),
    queryFn: async () => {
      const res = await reportsService.getFinancialReport(params);
      return res.data;
    },
  });
}

export function useAlerts() {
  return useQuery({
    queryKey: reportKeys.alerts(),
    queryFn: async () => {
      const res = await reportsService.getAlerts();
      return res.data;
    },
  });
}

export function useUpdateAlertRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ type, data }: { type: string; data: UpdateAlertRuleInput }) => {
      return reportsService.updateAlertRule(type, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.all });
    },
  });
}
