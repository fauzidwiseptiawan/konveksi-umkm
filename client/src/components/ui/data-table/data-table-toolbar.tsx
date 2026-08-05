"use client";

import { Grid, LayoutList, RotateCcw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DataTableToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterSlots?: React.ReactNode;
  actionSlots?: React.ReactNode;
  onResetFilters?: () => void;
  isFiltered?: boolean;
  viewMode?: "table" | "grid";
  onViewModeChange?: (mode: "table" | "grid") => void;
  className?: string;
}

export function DataTableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  filterSlots,
  actionSlots,
  onResetFilters,
  isFiltered,
  viewMode,
  onViewModeChange,
  className,
}: DataTableToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 py-2",
        className,
      )}
    >
      {/* Kiri: Search Input & Filter Slots */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {onSearchChange !== undefined && (
          <div className="relative min-w-55 max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-9 pl-9 pr-8 text-xs bg-background/60 shadow-none focus-visible:ring-1"
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onSearchChange("")}
                className="absolute right-1 top-1/2 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </Button>
            )}
          </div>
        )}

        {/* Custom Filter Components (Faceted filters, select, dll) */}
        {filterSlots}

        {/* Reset Filter Button */}
        {isFiltered && onResetFilters && (
          <Button
            variant="ghost"
            onClick={onResetFilters}
            className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            Reset Filter
          </Button>
        )}
      </div>

      {/* Kanan: View Mode Switcher & Action Slots */}
      <div className="flex items-center gap-2">
        {onViewModeChange && viewMode && (
          <div className="flex items-center rounded-lg border border-border/50 bg-background/50 p-0.5">
            <Button
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onViewModeChange("table")}
              className="h-8 px-2.5 text-xs"
              title="Tampilan Tabel"
            >
              <LayoutList className="mr-1 size-3.5" />
              Tabel
            </Button>
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onViewModeChange("grid")}
              className="h-8 px-2.5 text-xs"
              title="Tampilan Kartu Grid"
            >
              <Grid className="mr-1 size-3.5" />
              Grid
            </Button>
          </div>
        )}

        {/* Dynamic Action Slots (+ Tambah Data, Export, DLL) */}
        {actionSlots}
      </div>
    </div>
  );
}
