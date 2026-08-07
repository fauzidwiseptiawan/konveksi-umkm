"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PaginationMeta } from "@/types/api.types";

interface DataTablePaginationProps {
  meta?: PaginationMeta;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  pageSizeOptions?: number[];
  itemCount?: number;
}

export function DataTablePagination({
  meta,
  page,
  limit,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [10, 20, 50, 100],
  itemCount = 0,
}: DataTablePaginationProps) {
  const total = meta?.total ?? (itemCount > 0 ? itemCount : 0);
  const totalPages = meta?.totalPages ?? (Math.ceil(total / limit) || 1);

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const canGoPrevious = page > 1;
  const canGoNext = page < totalPages;

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-4 px-2 py-3 sm:flex-row">
      {/* Informative counter */}
      <div className="flex-1 text-xs text-muted-foreground">
        {total > 0 ? (
          <span>
            Menampilkan{" "}
            <strong className="font-semibold text-foreground">
              {startItem}
            </strong>{" "}
            -{" "}
            <strong className="font-semibold text-foreground">{endItem}</strong>{" "}
            dari{" "}
            <strong className="font-semibold text-foreground">{total}</strong>{" "}
            data
          </span>
        ) : (
          <span>Tidak ada data untuk ditampilkan</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6 lg:gap-8">
        {/* Page size selector */}
        <div className="flex items-center space-x-2">
          <p className="text-xs font-medium text-muted-foreground">
            Baris per halaman
          </p>
          <Select
            value={String(limit)}
            onValueChange={(value) => {
              onLimitChange(Number(value));
              onPageChange(1);
            }}
          >
            <SelectTrigger className="h-8 w-17.5 text-xs">
              <SelectValue placeholder={String(limit)} />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptions.map((pageSize) => (
                <SelectItem
                  key={pageSize}
                  value={String(pageSize)}
                  className="text-xs"
                >
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Page counter & Navigation buttons */}
        <div className="flex items-center space-x-2">
          <div className="flex w-25 items-center justify-center text-xs font-medium text-muted-foreground">
            Halaman {page} dari {totalPages}
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              className="hidden size-8 p-0 lg:flex"
              onClick={() => onPageChange(1)}
              disabled={!canGoPrevious}
            >
              <span className="sr-only">Halaman Pertama</span>
              <ChevronsLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              className="size-8 p-0"
              onClick={() => onPageChange(page - 1)}
              disabled={!canGoPrevious}
            >
              <span className="sr-only">Halaman Sebelumnya</span>
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              className="size-8 p-0"
              onClick={() => onPageChange(page + 1)}
              disabled={!canGoNext}
            >
              <span className="sr-only">Halaman Berikutnya</span>
              <ChevronRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden size-8 p-0 lg:flex"
              onClick={() => onPageChange(totalPages)}
              disabled={!canGoNext}
            >
              <span className="sr-only">Halaman Terakhir</span>
              <ChevronsRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
