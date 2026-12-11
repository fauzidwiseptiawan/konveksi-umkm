export interface QueryReportParams {
  startDate?: string;
  endDate?: string;
  productId?: string;
  customerId?: string;
  limit?: number;
}

export interface ReportPeriod {
  startDate: string;
  endDate: string;
}

export interface ExecutiveDashboardKpis {
  firstPassYieldPercent: number;
  rejectRatePercent: number;
  onTimeCompletionRatePercent: number;
  criticalStockCount: number;
  totalRevenue: number;
  estimatedMaterialUnitsUsed: number;
  grossMarginPercent: number;
  totalUnpaidAR: number;
  totalOverdueAR: number;
}

export interface ExecutiveDashboardData {
  period: ReportPeriod;
  kpis: ExecutiveDashboardKpis;
  activeAlertsCount: number;
  healthStatus?: "SEHAT" | "WASPADA" | "KRITIS";
  summaryText?: string;
  insights?: string[];
}

export interface ProductionStageSummary {
  total: number;
  done: number;
  inProgress: number;
  pending: number;
}

export interface ProductionReportData {
  totalOrdersEvaluated: number;
  avgCycleTimeHours: number;
  stageSummary: Record<string, ProductionStageSummary>;
  summaryText?: string;
}

export interface CriticalInventoryItem {
  id: string;
  name: string;
  code: string;
  currentStock: number;
  minStock: number;
  unit: string;
  status: "OUT_OF_STOCK" | "CRITICAL";
}

export interface InventoryReportData {
  totalRawMaterialTypes: number;
  criticalItemsCount: number;
  criticalItems: CriticalInventoryItem[];
  totalWasteQtyRecorded: number;
  summaryText?: string;
}

export interface TopProductSales {
  name: string;
  sku: string;
  totalQty: number;
  totalRevenue: number;
}

export interface TopCustomerSales {
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
}

export interface SalesReportData {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  repeatCustomerRatePercent: number;
  topProducts: TopProductSales[];
  topCustomers: TopCustomerSales[];
  summaryText?: string;
}

export interface AgingBuckets {
  current0To30Days: number;
  overdue31To60Days: number;
  criticalOver60Days: number;
}

export interface AgingDetail {
  invoiceId: string;
  invoiceNumber: string;
  customerName: string;
  totalAmount: number;
  totalPaid: number;
  outstanding: number;
  dueAt: string;
  ageDays: number;
}

export interface FinancialReportData {
  totalUnpaidAR: number;
  agingBuckets: AgingBuckets;
  unpaidInvoicesCount: number;
  agingDetails: AgingDetail[];
  summaryText?: string;
}

export interface AlertItem {
  id: string;
  name: string;
  stock: number;
  minStock: number;
}

export interface ActiveAlert {
  type: string;
  title: string;
  message: string;
  severity: "HIGH" | "MEDIUM" | "LOW" | string;
  items?: AlertItem[];
}

export interface AlertRule {
  id?: string;
  type: string;
  threshold: number;
  targetRole: string;
  isEnabled: boolean;
}

export interface AlertsResponseData {
  totalActiveAlerts: number;
  alerts: ActiveAlert[];
  rules: AlertRule[];
}

export interface UpdateAlertRuleInput {
  threshold?: number;
  targetRole?: string;
  isEnabled?: boolean;
}
