"use client";

import { Kanban as KanbanIcon, RefreshCw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface KanbanHeaderProps {
  search: string;
  onSearchChange: (val: string) => void;
  onRefresh?: () => void;
  isFetching?: boolean;
}

export function KanbanHeader({
  search,
  onSearchChange,
  onRefresh,
  isFetching,
}: KanbanHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-bold text-2xl text-foreground tracking-tight flex items-center gap-2">
          <KanbanIcon className="size-6 text-primary" />
          Papan SPK & Produksi Konveksi
        </h1>
        <p className="text-muted-foreground text-sm">
          Geser (Drag & Drop) kartu pesanan antar kolom untuk memperbarui status alur produksi secara real-time.
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari SPK / Pelanggan..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>

        {/* Refresh Button */}
        {onRefresh && (
          <Button
            variant="outline"
            size="icon"
            onClick={onRefresh}
            disabled={isFetching}
            className="size-9 rounded-xl shrink-0"
            title="Refresh Data Kanban"
          >
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin text-primary" : ""}`} />
          </Button>
        )}
      </div>
    </div>
  );
}
