"use client";

import * as React from "react";
import { AlertTriangle, Boxes, DollarSign, Factory, LayoutDashboard, ShoppingBag } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePermissions } from "@/hooks/use-permissions";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useAlerts,
  useExecutiveDashboard,
  useFinancialReport,
  useInventoryReport,
  useProductionReport,
  useSalesReport,
} from "@/hooks/queries/use-report-queries";
import type { AlertRule, QueryReportParams } from "@/types/entities/report.types";
import { ReportsHeader } from "./reports-header";
import { ExecutiveTab } from "./executive-tab";
import { ProductionTab } from "./production-tab";
import { InventoryTab } from "./inventory-tab";
import { SalesTab } from "./sales-tab";
import { FinancialTab } from "./financial-tab";
import { AlertsTab } from "./alerts-tab";
import { EditAlertRuleSheet } from "./edit-alert-rule-sheet";

export function ReportsView() {
  const { hasPermission } = usePermissions();

  const canExecutive = hasPermission("report.view-executive");
  const canOperational = hasPermission("report.view-operational");
  const canSales = hasPermission("report.view-sales");

  // Determine initial active tab based on user permissions
  const defaultTab = canExecutive ? "executive" : canOperational ? "production" : canSales ? "sales" : "alerts";

  const [activeTab, setActiveTab] = React.useState<string>(defaultTab);

  const [queryParams, setQueryParams] = React.useState<QueryReportParams>({
    limit: 10,
  });

  // Debounce query params 300ms untuk mencegah spam request API saat memilih filter
  const debouncedQueryParams = useDebounce(queryParams, 300);

  const [editingRule, setEditingRule] = React.useState<AlertRule | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState<boolean>(false);

  // Queries (menggunakan debouncedQueryParams)
  const executiveQuery = useExecutiveDashboard(canExecutive ? debouncedQueryParams : undefined);
  const productionQuery = useProductionReport(canOperational ? debouncedQueryParams : undefined);
  const inventoryQuery = useInventoryReport(canOperational ? debouncedQueryParams : undefined);
  const salesQuery = useSalesReport(canSales ? debouncedQueryParams : undefined);
  const financialQuery = useFinancialReport(canExecutive ? debouncedQueryParams : undefined);
  const alertsQuery = useAlerts();

  const handleQueryChange = (newParams: Partial<QueryReportParams>) => {
    setQueryParams((prev) => ({ ...prev, ...newParams }));
  };

  const handleResetFilters = () => {
    setQueryParams({ limit: 10 });
  };

  const handleRefresh = () => {
    executiveQuery.refetch();
    productionQuery.refetch();
    inventoryQuery.refetch();
    salesQuery.refetch();
    financialQuery.refetch();
    alertsQuery.refetch();
  };

  const isFetching =
    executiveQuery.isFetching ||
    productionQuery.isFetching ||
    inventoryQuery.isFetching ||
    salesQuery.isFetching ||
    financialQuery.isFetching ||
    alertsQuery.isFetching;

  const handleOpenEditSheet = (rule: AlertRule) => {
    setEditingRule(rule);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header with Date Range Filter & Actions */}
      <ReportsHeader
        queryParams={queryParams}
        onQueryChange={handleQueryChange}
        onResetFilters={handleResetFilters}
        onRefresh={handleRefresh}
        isFetching={isFetching}
      />

      {/* Tabs Layout */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="overflow-x-auto pb-1">
          <TabsList className="h-10 w-max sm:w-full justify-start border bg-card p-1">
            {canExecutive && (
              <TabsTrigger value="executive" className="gap-1.5 text-xs font-semibold">
                <LayoutDashboard className="size-3.5" /> Eksekutif
              </TabsTrigger>
            )}
            {canOperational && (
              <TabsTrigger value="production" className="gap-1.5 text-xs font-semibold">
                <Factory className="size-3.5" /> Produksi & QC
              </TabsTrigger>
            )}
            {canOperational && (
              <TabsTrigger value="inventory" className="gap-1.5 text-xs font-semibold">
                <Boxes className="size-3.5" /> Stok & Material
              </TabsTrigger>
            )}
            {canSales && (
              <TabsTrigger value="sales" className="gap-1.5 text-xs font-semibold">
                <ShoppingBag className="size-3.5" /> Penjualan
              </TabsTrigger>
            )}
            {canExecutive && (
              <TabsTrigger value="financial" className="gap-1.5 text-xs font-semibold">
                <DollarSign className="size-3.5" /> Keuangan & AR
              </TabsTrigger>
            )}
            {canOperational && (
              <TabsTrigger value="alerts" className="gap-1.5 text-xs font-semibold">
                <AlertTriangle className="size-3.5" /> Alert Rules
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        {/* Tab Contents */}
        {canExecutive && (
          <TabsContent value="executive">
            <ExecutiveTab data={executiveQuery.data} isLoading={executiveQuery.isLoading} />
          </TabsContent>
        )}

        {canOperational && (
          <TabsContent value="production">
            <ProductionTab data={productionQuery.data} isLoading={productionQuery.isLoading} />
          </TabsContent>
        )}

        {canOperational && (
          <TabsContent value="inventory">
            <InventoryTab data={inventoryQuery.data} isLoading={inventoryQuery.isLoading} />
          </TabsContent>
        )}

        {canSales && (
          <TabsContent value="sales">
            <SalesTab data={salesQuery.data} isLoading={salesQuery.isLoading} />
          </TabsContent>
        )}

        {canExecutive && (
          <TabsContent value="financial">
            <FinancialTab data={financialQuery.data} isLoading={financialQuery.isLoading} />
          </TabsContent>
        )}

        {canOperational && (
          <TabsContent value="alerts">
            <AlertsTab
              data={alertsQuery.data}
              isLoading={alertsQuery.isLoading}
              onEditRule={handleOpenEditSheet}
              canManageAlertRules={canExecutive}
            />
          </TabsContent>
        )}
      </Tabs>

      {/* Edit Alert Rule Sheet */}
      <EditAlertRuleSheet open={sheetOpen} onOpenChange={setSheetOpen} rule={editingRule} />
    </div>
  );
}
