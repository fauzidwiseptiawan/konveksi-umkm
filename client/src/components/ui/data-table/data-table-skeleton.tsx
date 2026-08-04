"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface DataTableTableSkeletonProps {
  columnCount: number;
  rowCount?: number;
}

export function DataTableTableSkeleton({
  columnCount,
  rowCount = 5,
}: DataTableTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <TableRow
          key={`data-table-skeleton-row-${rowIndex}`}
          className="border-b border-border/30 hover:bg-transparent"
        >
          {Array.from({ length: columnCount }).map((_, colIndex) => (
            <TableCell key={`data-table-skeleton-cell-${colIndex}`} className="py-4">
              {colIndex === 0 ? (
                // Kolom 1: SKU / ID / Short Code
                <Skeleton className="h-5 w-20 rounded-md bg-muted/70" />
              ) : colIndex === 1 ? (
                // Kolom 2: Title / Primary content with avatar/icon
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-xl shrink-0 bg-muted/70" />
                  <div className="flex flex-col gap-1.5 flex-1">
                    <Skeleton className="h-4 w-3/4 rounded-md bg-muted/70" />
                    <Skeleton className="h-3 w-1/2 rounded-md bg-muted/50" />
                  </div>
                </div>
              ) : colIndex === columnCount - 1 ? (
                // Kolom Terakhir: Actions button
                <div className="flex justify-end">
                  <Skeleton className="size-8 rounded-lg bg-muted/70" />
                </div>
              ) : (
                // Kolom tengah: Badge / Values / Status
                <Skeleton
                  className={cn(
                    "h-4 rounded-md bg-muted/70",
                    colIndex % 2 === 0 ? "w-24" : "w-16",
                  )}
                />
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

interface DataTableGridSkeletonProps {
  count?: number;
}

export function DataTableGridSkeleton({ count = 6 }: DataTableGridSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Card
          key={`data-table-grid-skeleton-${i}`}
          className="shadow-none rounded-2xl border border-border/50 bg-card/60 p-1 space-y-4"
        >
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div className="flex items-center gap-3 w-full">
              <Skeleton className="size-10 rounded-xl shrink-0 bg-muted/70" />
              <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-4 w-2/3 rounded-md bg-muted/70" />
                <Skeleton className="h-3 w-1/3 rounded-md bg-muted/50" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <Skeleton className="h-8 w-full rounded-lg bg-muted/40" />
            <div className="flex items-center justify-between border-t border-border/30 pt-3">
              <div className="flex flex-col gap-1">
                <Skeleton className="h-3 w-16 rounded-md bg-muted/50" />
                <Skeleton className="h-5 w-24 rounded-md bg-muted/70" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full bg-muted/60" />
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
