"use client";

import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface DataTableColumnHeaderProps<
  TData,
  TValue,
> extends React.HTMLAttributes<HTMLDivElement> {
  column?: Column<TData, TValue>;
  title: string;
  sortKey?: string;
  currentSort?: string;
  currentOrder?: "asc" | "desc";
  onSort?: (sortKey: string) => void;
  onSortOrder?: (sortKey: string, order?: "asc" | "desc" | "reset") => void;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  sortKey,
  currentSort,
  currentOrder,
  onSort,
  onSortOrder,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const isTanStackSorted = column?.getIsSorted();
  const keyToUse = sortKey || column?.id;

  // Determine active sort state (dari TanStack atau manual props)
  const isSorted = currentSort
    ? currentSort === keyToUse
    : Boolean(isTanStackSorted);
  const isDesc = currentOrder
    ? currentOrder === "desc"
    : isTanStackSorted === "desc";

  if (!keyToUse && !column?.getCanSort()) {
    return (
      <div
        className={cn(
          "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
          className,
        )}
      >
        {title}
      </div>
    );
  }

  const handleSetAsc = () => {
    if (onSortOrder && keyToUse) {
      onSortOrder(keyToUse, "asc");
    } else if (column) {
      column.toggleSorting(false);
    } else if (onSort && keyToUse) {
      onSort(keyToUse);
    }
  };

  const handleSetDesc = () => {
    if (onSortOrder && keyToUse) {
      onSortOrder(keyToUse, "desc");
    } else if (column) {
      column.toggleSorting(true);
    } else if (onSort && keyToUse) {
      onSort(keyToUse);
    }
  };

  const handleReset = () => {
    if (onSortOrder && keyToUse) {
      onSortOrder(keyToUse, "reset");
    } else if (column) {
      column.clearSorting();
    } else if (onSort && keyToUse) {
      onSort(keyToUse);
    }
  };

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 data-[state=open]:bg-accent font-semibold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            <span>{title}</span>
            {isSorted ? (
              isDesc ? (
                <ArrowDown className="ml-2 size-3.5 text-primary font-bold" />
              ) : (
                <ArrowUp className="ml-2 size-3.5 text-primary font-bold" />
              )
            ) : (
              <ArrowUpDown className="ml-2 size-3.5 opacity-50 hover:opacity-100" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="rounded-xl min-w-37.5">
          <DropdownMenuItem
            onClick={handleSetAsc}
            className="text-xs cursor-pointer"
          >
            <ArrowUp className="mr-2 size-3.5 text-muted-foreground" />
            Ascending (A-Z)
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleSetDesc}
            className="text-xs cursor-pointer"
          >
            <ArrowDown className="mr-2 size-3.5 text-muted-foreground" />
            Descending (Z-A)
          </DropdownMenuItem>
          {isSorted && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleReset}
                className="text-xs cursor-pointer text-muted-foreground"
              >
                <RotateCcw className="mr-2 size-3.5" />
                Reset Pengurutan
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
