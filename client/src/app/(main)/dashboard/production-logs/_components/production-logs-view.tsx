"use client";

import { useMemo, useState } from "react";
import { DataTable, useDataTable } from "@/components/ui/data-table";
import { useProductionLogs } from "@/hooks/queries/use-production-log-queries";
import { usePermissions } from "@/hooks/use-permissions";
import type {
  ProductionLog,
  ProductionStage,
  ProductionStatus,
  QueryProductionLogParams,
} from "@/types/entities/production-log.types";

import { getProductionLogColumns } from "./production-log-columns";
import { ProductionLogHeader } from "./production-log-header";
import { ProductionLogKpiCards } from "./production-log-kpi-cards";
import { ProductionLogSheet } from "./production-log-sheet";
import { ProductionPipelineBoard } from "./production-pipeline-board";

export function ProductionLogsView() {
  const { hasPermission } = usePermissions();
  const canUpdate = hasPermission("production-log.update");

  const [viewMode, setViewMode] = useState<"table" | "pipeline">("pipeline");
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<ProductionLog | null>(null);

  const { page, setPage, limit, setLimit, search, setSearch } = useDataTable({
    initialLimit: 50,
  });

  const queryParamsWithFilters: QueryProductionLogParams = useMemo(() => {
    return {
      page,
      limit: viewMode === "pipeline" ? 100 : limit,
      sort: "createdAt",
      order: "asc",
      stage:
        stageFilter !== "ALL" ? (stageFilter as ProductionStage) : undefined,
      status:
        statusFilter !== "ALL" ? (statusFilter as ProductionStatus) : undefined,
    };
  }, [page, limit, stageFilter, statusFilter, viewMode]);

  const {
    data: responseData,
    isLoading,
    isFetching,
  } = useProductionLogs(queryParamsWithFilters);

  const rawLogs = responseData?.data ?? [];
  const total = responseData?.meta?.total ?? rawLogs.length;
  const totalPages = responseData?.meta?.totalPages ?? 1;

  // Filter tambahan di client jika user mengetik di search bar
  const logs = useMemo(() => {
    if (!search.trim()) return rawLogs;
    const q = search.toLowerCase().trim();
    return rawLogs.filter((log) => {
      const matchOrder = log.order?.orderNumber?.toLowerCase().includes(q);
      const matchCust = log.order?.customer?.name?.toLowerCase().includes(q);
      const matchStaff = log.staff?.name?.toLowerCase().includes(q);
      const matchNotes = log.notes?.toLowerCase().includes(q);
      return matchOrder || matchCust || matchStaff || matchNotes;
    });
  }, [rawLogs, search]);

  const handleUpdate = (log: ProductionLog) => {
    setSelectedLog(log);
    setSheetOpen(true);
  };

  const columns = useMemo(
    () =>
      getProductionLogColumns({
        onUpdate: handleUpdate,
        canUpdate,
      }),
    [canUpdate],
  );

  return (
    <div className="space-y-6">
      {/* 1. Header & Filters Toolbar */}
      <ProductionLogHeader
        search={search}
        onSearchChange={setSearch}
        selectedStage={stageFilter}
        onStageChange={setStageFilter}
        selectedStatus={statusFilter}
        onStatusChange={setStatusFilter}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalLogs={total}
        onResetFilters={() => {
          setSearch("");
          setStageFilter("ALL");
          setStatusFilter("ALL");
        }}
      />

      {/* 2. KPI Cards */}
      <ProductionLogKpiCards logs={rawLogs} total={total} />

      {/* 3. Main Content (Table or Pipeline Board) */}
      {viewMode === "table" ? (
        <DataTable
          data={logs}
          columns={columns}
          isLoading={isLoading}
          isFetching={isFetching}
          meta={{
            page,
            limit,
            total,
            totalPages,
          }}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      ) : (
        <ProductionPipelineBoard
          logs={logs}
          onUpdate={handleUpdate}
          canUpdate={canUpdate}
        />
      )}

      {/* 4. Responsive Sheet */}
      <ProductionLogSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        log={selectedLog}
      />
    </div>
  );
}
