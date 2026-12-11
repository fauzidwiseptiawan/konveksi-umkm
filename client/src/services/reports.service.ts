import { apiClient } from "./api-client";
import type {
  AlertsResponseData,
  ExecutiveDashboardData,
  FinancialReportData,
  InventoryReportData,
  ProductionReportData,
  QueryReportParams,
  SalesReportData,
  UpdateAlertRuleInput,
} from "@/types/entities/report.types";

function buildQueryString(params?: QueryReportParams): string {
  if (!params) return "";
  const query = new URLSearchParams();
  if (params.startDate) query.append("startDate", params.startDate);
  if (params.endDate) query.append("endDate", params.endDate);
  if (params.productId) query.append("productId", params.productId);
  if (params.customerId) query.append("customerId", params.customerId);
  if (params.limit) query.append("limit", params.limit.toString());
  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
}

export const reportsService = {
  getExecutiveDashboard: (params?: QueryReportParams) =>
    apiClient<ExecutiveDashboardData>(`/reports/executive-dashboard${buildQueryString(params)}`),

  getProductionReport: (params?: QueryReportParams) =>
    apiClient<ProductionReportData>(`/reports/production${buildQueryString(params)}`),

  getInventoryReport: (params?: QueryReportParams) =>
    apiClient<InventoryReportData>(`/reports/inventory${buildQueryString(params)}`),

  getSalesReport: (params?: QueryReportParams) =>
    apiClient<SalesReportData>(`/reports/sales${buildQueryString(params)}`),

  getFinancialReport: (params?: QueryReportParams) =>
    apiClient<FinancialReportData>(`/reports/financial${buildQueryString(params)}`),

  getAlerts: () => apiClient<AlertsResponseData>("/reports/alerts"),

  updateAlertRule: (type: string, data: UpdateAlertRuleInput) =>
    apiClient<void>(`/reports/alert-rules/${type}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
