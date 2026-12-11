"use client";

import * as React from "react";
import { Filter, RefreshCw, Sparkles } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomers } from "@/hooks/queries/use-customer-queries";
import { useProducts } from "@/hooks/queries/use-product-queries";
import type { QueryReportParams } from "@/types/entities/report.types";
import type { Customer } from "@/types/entities/customer.types";
import type { Product } from "@/types/entities/product.types";
import type { DateRange } from "react-day-picker";

interface ReportsHeaderProps {
  queryParams: QueryReportParams;
  onQueryChange: (newParams: Partial<QueryReportParams>) => void;
  onResetFilters: () => void;
  onRefresh: () => void;
  isFetching?: boolean;
}

function toYmdString(val: any): string | undefined {
  if (!val) return undefined;
  if (typeof val === "string") return val.split("T")[0];
  if (val instanceof Date && !isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, "0");
    const d = String(val.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return undefined;
}

export function ReportsHeader({
  queryParams,
  onQueryChange,
  onResetFilters,
  onRefresh,
  isFetching,
}: ReportsHeaderProps) {
  const { data: customersResponse } = useCustomers({ limit: 100 });
  const { data: productsResponse } = useProducts({ limit: 100 });

  const customers: Customer[] = customersResponse?.data || [];
  const products: Product[] = productsResponse?.data || [];

  const dateRangeValue: DateRange | undefined = React.useMemo(() => {
    if (!queryParams.startDate) return undefined;
    const fromDate = new Date(queryParams.startDate);
    const toDate = queryParams.endDate ? new Date(queryParams.endDate) : undefined;
    return {
      from: !isNaN(fromDate.getTime()) ? fromDate : undefined,
      to: toDate && !isNaN(toDate.getTime()) ? toDate : undefined,
    };
  }, [queryParams.startDate, queryParams.endDate]);

  const handleDateRangeChange = (range: any) => {
    if (!range || !range.from) {
      onQueryChange({ startDate: undefined, endDate: undefined });
      return;
    }
    const startDate = toYmdString(range.from);
    const endDate = toYmdString(range.to) || startDate;
    onQueryChange({ startDate, endDate });
  };

  const hasActiveFilters = Boolean(
    queryParams.startDate ||
      queryParams.endDate ||
      queryParams.productId ||
      queryParams.customerId ||
      (queryParams.limit && queryParams.limit !== 10),
  );

  return (
    <div className="space-y-4">
      {/* Banner info & Judul Halaman */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Laporan & Analitik Business Intelligence</h1>
              <p className="text-xs text-muted-foreground">
                Ringkasan KPI eksekutif, efisiensi produksi, pergerakan bahan baku, performa penjualan & AR aging.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
            className="h-9 gap-1.5 text-xs font-medium"
          >
            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
            Muat Ulang
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 bg-card p-3 rounded-xl border shadow-2xs items-center">
        {/* Date Picker Mode Range (date-picker-standard) */}
        <div className="lg:col-span-4 space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Filter className="size-3" /> Rentang Tanggal
          </label>
          <DatePicker
            mode="range"
            value={dateRangeValue}
            onChange={handleDateRangeChange}
            placeholder="Pilih rentang tanggal filter"
          />
        </div>

        {/* Product Filter */}
        <div className="lg:col-span-3 space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">Spesifik Produk</label>
          <Select
            value={queryParams.productId || "ALL"}
            onValueChange={(val) => onQueryChange({ productId: val === "ALL" ? undefined : val })}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Semua Produk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Produk</SelectItem>
              {products.map((p: Product) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Customer Filter */}
        <div className="lg:col-span-3 space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">Spesifik Customer</label>
          <Select
            value={queryParams.customerId || "ALL"}
            onValueChange={(val) => onQueryChange({ customerId: val === "ALL" ? undefined : val })}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Semua Customer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Customer</SelectItem>
              {customers.map((c: Customer) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Limit & Reset */}
        <div className="lg:col-span-2 flex items-end gap-2 pt-5 sm:pt-0">
          <div className="flex-1 space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Top Limit</label>
            <Select
              value={String(queryParams.limit || 10)}
              onValueChange={(val) => onQueryChange({ limit: Number(val) })}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">Top 5</SelectItem>
                <SelectItem value="10">Top 10</SelectItem>
                <SelectItem value="20">Top 20</SelectItem>
                <SelectItem value="50">Top 50</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-9 px-2 text-xs text-muted-foreground hover:text-foreground shrink-0"
              title="Reset Filter"
            >
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
