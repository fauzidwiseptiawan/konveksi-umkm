"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableFacetedFilter,
  useDataTable,
} from "@/components/ui/data-table";
import { useRawMaterials } from "@/hooks/queries/use-raw-material-queries";
import { useStockMovements } from "@/hooks/queries/use-stock-movement-queries";
import type { RawMaterial } from "@/types/entities/raw-material.types";
import type { StockMovement } from "@/types/entities/stock-movement.types";
import { Boxes, Clock, ExternalLink, FileText, Package } from "lucide-react";
import { useMemo, useState } from "react";

import {
  ComboboxSelect,
  type ComboboxOption,
} from "@/components/ui/combobox-select";
import { getStockMovementColumns } from "./stock-movement-columns";
import { StockMovementDetailSheet } from "./stock-movement-detail-sheet";
import { StockMovementGridCard } from "./stock-movement-grid-card";
import { StockMovementHeader } from "./stock-movement-header";
import { StockMovementSheet } from "./stock-movement-sheet";

export function StockMovementView() {
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockMovement | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Fetch raw materials for rawMaterialId filter dropdown
  const { data: rawMaterialsData } = useRawMaterials({ page: 1, limit: 100 });

  const rawDataMaterials = rawMaterialsData as unknown as {
    data?: RawMaterial[];
  };
  const rawMaterialsList: RawMaterial[] = Array.isArray(rawDataMaterials?.data)
    ? rawDataMaterials.data
    : Array.isArray(rawDataMaterials)
      ? (rawDataMaterials as unknown as RawMaterial[])
      : [];

  const rawMaterialOptions: ComboboxOption[] = useMemo(() => {
    const opts: ComboboxOption[] = [
      {
        value: "ALL",
        label: "Semua Bahan Baku",
      },
    ];
    rawMaterialsList.forEach((m) => {
      opts.push({
        value: m.id,
        label: m.name,
        searchValue: `${m.name} ${m.code || ""} ${m.unit}`,
      });
    });
    return opts;
  }, [rawMaterialsList]);

  const {
    queryParams,
    page,
    setPage,
    limit,
    setLimit,
    search,
    setSearch,
    sort,
    order,
    handleSort,
    filters,
    setFilter,
    resetFilters,
  } = useDataTable({
    initialSort: "movedAt",
    initialOrder: "desc",
    initialLimit: 10,
    initialFilters: { type: "ALL", rawMaterialId: "ALL" },
  });

  const isFiltered = Boolean(
    search ||
    (filters.type && filters.type !== "ALL") ||
    (filters.rawMaterialId && filters.rawMaterialId !== "ALL"),
  );

  const {
    data: stockData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useStockMovements(queryParams);

  // Parsing data & meta response backend flexibly
  const rawData = stockData as unknown as {
    data?: StockMovement[];
    meta?: { page: number; limit: number; total: number; totalPages: number };
  };

  const items: StockMovement[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData)
      ? (rawData as unknown as StockMovement[])
      : [];

  const meta = rawData?.meta || (stockData as any)?.meta;

  const handleViewDetail = (item: StockMovement) => {
    setSelectedItem(item);
    setDetailOpen(true);
  };

  const columns = useMemo(
    () =>
      getStockMovementColumns({
        sort,
        order: order as "asc" | "desc",
        onSortOrder: handleSort,
        onViewDetail: handleViewDetail,
      }),
    [sort, order, handleSort],
  );

  return (
    <div className="space-y-6">
      {/* Header & Action Button */}
      <StockMovementHeader
        items={items}
        onRecordMovement={() => setDialogOpen(true)}
      />

      {/* Main DataTable & Grid */}
      <DataTable
        columns={columns}
        data={items}
        meta={meta}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        error={error}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        order={order}
        onSortChange={handleSort}
        searchPlaceholder="Cari berdasarkan bahan baku / catatan..."
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onResetFilters={resetFilters}
        isFiltered={isFiltered}
        filterSlots={
          <>
            <DataTableFacetedFilter
              title="Tipe Mutasi"
              value={(filters.type as string) || "ALL"}
              options={[
                { label: "Semua Tipe", value: "ALL" },
                { label: "STOK MASUK (IN)", value: "IN" },
                { label: "KELUAR PRODUKSI (OUT)", value: "OUT" },
                { label: "AFVAL / WASTE", value: "WASTE" },
              ]}
              onChange={(val) => setFilter("type", val)}
            />
            <div className="w-52 sm:w-60">
              <ComboboxSelect
                options={rawMaterialOptions}
                value={(filters.rawMaterialId as string) || "ALL"}
                onValueChange={(val) => setFilter("rawMaterialId", val)}
                placeholder="Semua Bahan Baku"
                searchPlaceholder="Cari nama / kode bahan..."
                emptyText="Bahan baku tidak ditemukan."
                triggerClassName="h-9 rounded-xl border-dashed text-xs shadow-none"
              />
            </div>
          </>
        }
        renderGridItem={(item) => (
          <StockMovementGridCard
            key={item.id}
            item={item}
            onViewDetail={handleViewDetail}
          />
        )}
        renderSubComponent={({ row }) => {
          const item = row.original;
          const material = item.rawMaterial;
          const orderObj = item.order;
          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              {/* Box 1: Info Bahan Baku */}
              <div className="rounded-xl border border-border/50 bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-bold text-foreground flex items-center gap-1.5 text-xs">
                    <Boxes className="size-3.5 text-primary" /> Detail Bahan
                    Baku
                  </span>
                  {material?.code && (
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {material.code}
                    </Badge>
                  )}
                </div>
                <div className="space-y-1.5 text-muted-foreground text-[11px]">
                  <div className="flex justify-between">
                    <span>Nama Bahan:</span>
                    <span className="font-semibold text-foreground">
                      {material?.name || "-"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Stok Gudang Saat Ini:</span>
                    <span className="font-bold text-foreground font-mono">
                      {material?.stock ?? "-"} {material?.unit || ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Minimum Stok Warning:</span>
                    <span className="font-semibold text-foreground font-mono">
                      {material?.minStock ?? "-"} {material?.unit || ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Box 2: Referensi Order & Customer */}
              <div className="rounded-xl border border-border/50 bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-bold text-foreground flex items-center gap-1.5 text-xs">
                    <Package className="size-3.5 text-primary" /> Referensi
                    Pesanan
                  </span>
                </div>
                {orderObj ? (
                  <div className="space-y-1.5 text-muted-foreground text-[11px]">
                    <div className="flex justify-between">
                      <span>No. Order Pesanan:</span>
                      <span className="font-bold text-foreground font-mono">
                        {orderObj.orderNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Nama Pemesan / Customer:</span>
                      <span className="font-semibold text-foreground">
                        {orderObj.customer?.name || "-"}
                      </span>
                    </div>
                    {orderObj.customer?.email && (
                      <div className="flex justify-between">
                        <span>Email Customer:</span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {orderObj.customer.email}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground italic text-[11px] py-1">
                    Pencatatan Penyesuaian Manual / Stock Opname Gudang (Tanpa
                    Order Pesanan).
                  </p>
                )}
              </div>

              {/* Box 3: Catatan & Quick Actions */}
              <div className="rounded-xl border border-border/50 bg-card p-3.5 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b pb-2 mb-2">
                    <span className="font-bold text-foreground flex items-center gap-1.5 text-xs">
                      <FileText className="size-3.5 text-primary" /> Catatan
                      Operasional
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                      <Clock className="size-3" /> ID: {item.id.slice(0, 8)}
                    </span>
                  </div>
                  <p className="text-muted-foreground bg-muted/40 p-2.5 rounded-lg text-[11px] leading-relaxed italic border">
                    {item.notes
                      ? `"${item.notes}"`
                      : "Tidak ada catatan keterangan khusus."}
                  </p>
                </div>
                <div className="flex items-center justify-end pt-2 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewDetail(item)}
                    className="h-7 text-[11px] font-semibold text-primary hover:text-primary hover:bg-primary/10 rounded-lg gap-1.5 p-0"
                  >
                    <ExternalLink className="size-3" /> Buka Rincian Sheet
                    &rarr;
                  </Button>
                </div>
              </div>
            </div>
          );
        }}
      />

      {/* Dialog Record Stock Movement */}
      <StockMovementSheet open={dialogOpen} onOpenChange={setDialogOpen} />

      {/* Detail Sheet */}
      <StockMovementDetailSheet
        item={selectedItem}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}
