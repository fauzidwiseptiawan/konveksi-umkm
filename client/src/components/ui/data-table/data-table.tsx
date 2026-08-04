"use client";

import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/types/api.types";

import { DataTablePagination } from "./data-table-pagination";
import {
  DataTableGridSkeleton,
  DataTableTableSkeleton,
} from "./data-table-skeleton";
import { DataTableToolbar } from "./data-table-toolbar";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  meta?: PaginationMeta;
  isLoading?: boolean;
  isFetching?: boolean;
  showSkeleton?: boolean;
  isError?: boolean;
  error?: Error | null;

  // Pagination State
  page?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;

  // Search & Filter Toolbar Props
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterSlots?: React.ReactNode;
  actionSlots?: React.ReactNode;
  onResetFilters?: () => void;
  isFiltered?: boolean;

  // Sort Props
  sort?: string;
  order?: "asc" | "desc";
  onSortChange?: (sortKey: string) => void;

  // View Mode Props (Table vs Grid)
  viewMode?: "table" | "grid";
  onViewModeChange?: (mode: "table" | "grid") => void;
  renderGridItem?: (item: TData, index: number) => React.ReactNode;

  // Custom empty/error text
  emptyMessage?: string;
  emptyTitle?: string;
  className?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data = [],
  meta,
  isLoading = false,
  isFetching = false,
  showSkeleton: propShowSkeleton,
  isError = false,
  error,

  page = 1,
  limit = 10,
  onPageChange,
  onLimitChange,

  search,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  filterSlots,
  actionSlots,
  onResetFilters,
  isFiltered,

  sort,
  order,
  onSortChange,

  viewMode = "table",
  onViewModeChange,
  renderGridItem,

  emptyTitle = "Belum Ada Data",
  emptyMessage = "Tidak ada data yang ditemukan sesuai dengan kriteria filter saat ini.",
  className,
}: DataTableProps<TData, TValue>) {
  // Synchronize sorting state with TanStack Table
  const sortingState: SortingState = sort
    ? [{ id: sort, desc: order === "desc" }]
    : [];

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting: sortingState,
    },
    manualSorting: true,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
  });

  const showSkeleton = propShowSkeleton ?? (isLoading || isFetching);

  const renderTableContent = () => {
    if (showSkeleton) {
      return (
        <DataTableTableSkeleton
          columnCount={columns.length}
          rowCount={limit > 10 ? 10 : limit}
        />
      );
    }

    if (isError) {
      return (
        <TableRow>
          <TableCell colSpan={columns.length} className="h-48 text-center">
            <div className="flex flex-col items-center justify-center gap-2 p-6 text-destructive">
              <AlertCircle className="size-8 text-destructive" />
              <p className="font-semibold text-sm">Gagal memuat data dari server.</p>
              <p className="text-xs text-muted-foreground">
                {error?.message || "Terjadi kesalahan sistem."}
              </p>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (data.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={columns.length} className="h-48 text-center">
            <div className="flex flex-col items-center justify-center gap-2 p-6 text-muted-foreground">
              <Inbox className="size-8 text-muted-foreground/40" />
              <p className="font-medium text-sm text-foreground">{emptyTitle}</p>
              <p className="max-w-md text-xs">{emptyMessage}</p>
              {onResetFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onResetFilters}
                  className="mt-2 text-xs rounded-xl"
                >
                  <RefreshCw className="mr-1.5 size-3.5" /> Reset Filter & Search
                </Button>
              )}
            </div>
          </TableCell>
        </TableRow>
      );
    }

    return table.getRowModel().rows.map((row) => (
      <TableRow
        key={row.id}
        className="transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted border-b border-border/30"
      >
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  const renderGridContent = () => {
    if (showSkeleton) {
      return <DataTableGridSkeleton count={limit > 6 ? 6 : limit} />;
    }

    if (isError) {
      return (
        <div className="col-span-full flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center text-destructive">
          <AlertCircle className="size-6 text-destructive" />
          <p className="font-semibold text-sm">Gagal memuat data dari server.</p>
          <p className="text-xs opacity-80">{error?.message}</p>
        </div>
      );
    }

    if (data.length === 0) {
      return (
        <div className="col-span-full flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-border/40 bg-card/50 backdrop-blur-sm p-6 text-center text-muted-foreground">
          <Inbox className="size-8 text-muted-foreground/40" />
          <p className="font-medium text-sm text-foreground">{emptyTitle}</p>
          <p className="text-xs">{emptyMessage}</p>
          {onResetFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="mt-2 text-xs rounded-xl"
            >
              <RefreshCw className="mr-1.5 size-3.5" /> Reset Filter & Search
            </Button>
          )}
        </div>
      );
    }

    if (renderGridItem) {
      return data.map((item, index) => renderGridItem(item, index));
    }

    return null;
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Toolbar (Search, Filter, Action, View Mode) */}
      <DataTableToolbar
        search={search}
        onSearchChange={onSearchChange}
        searchPlaceholder={searchPlaceholder}
        filterSlots={filterSlots}
        actionSlots={actionSlots}
        onResetFilters={onResetFilters}
        isFiltered={isFiltered}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
      />

      {/* Body: Table Mode vs Grid Mode */}
      {viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-xs">
          <div className="relative w-full overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/40">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-border/40">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>{renderTableContent()}</TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {renderGridContent()}
        </div>
      )}

      {/* Pagination Footer */}
      {onPageChange && onLimitChange && (
        <DataTablePagination
          meta={meta}
          page={page}
          limit={limit}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      )}
    </div>
  );
}
