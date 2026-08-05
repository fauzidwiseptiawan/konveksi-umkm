"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Boxes,
  CheckCircle,
  Hourglass,
  LayoutGrid,
  LayoutList,
  List,
  RotateCcw,
  Search,
  Settings,
  SkipForward,
  X,
} from "lucide-react";

interface ProductionLogHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedStage: string;
  onStageChange: (stage: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  viewMode: "table" | "pipeline";
  onViewModeChange: (mode: "table" | "pipeline") => void;
  totalLogs?: number;
  onResetFilters?: () => void;
}

export function ProductionLogHeader({
  search,
  onSearchChange,
  selectedStage,
  onStageChange,
  selectedStatus,
  onStatusChange,
  viewMode,
  onViewModeChange,
  totalLogs = 0,
  onResetFilters,
}: ProductionLogHeaderProps) {
  const isFiltered =
    Boolean(search) || selectedStage !== "ALL" || selectedStatus !== "ALL";

  return (
    <div className="space-y-4">
      {/* BAR 1: Page Title & Mode Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Boxes className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                Log & Tahap Operasional Produksi
                <Badge
                  variant="secondary"
                  className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md"
                >
                  {totalLogs} Record
                </Badge>
              </h1>
            </div>
          </div>
          <p className="text-xs text-muted-foreground pl-11">
            Pantau dan update status 6 tahap pengerjaan sablon pabrik secara
            realtime.
          </p>
        </div>

        {/* View Mode Switcher Tabs */}
        <div className="flex items-center rounded-xl border bg-muted/40 p-1 shadow-2xs self-start sm:self-auto">
          <Button
            type="button"
            variant={viewMode === "table" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("table")}
            className={`h-8 px-3 text-xs rounded-lg gap-1.5 transition-all ${
              viewMode === "table"
                ? "shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutList className="size-3.5" />
            <span>Tabel Data</span>
          </Button>
          <Button
            type="button"
            variant={viewMode === "pipeline" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("pipeline")}
            className={`h-8 px-3 text-xs rounded-lg gap-1.5 transition-all ${
              viewMode === "pipeline"
                ? "shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid className="size-3.5" />
            <span>Pipeline Board</span>
          </Button>
        </div>
      </div>

      {/* BAR 2: Toolbar Filters Card */}
      <div className="rounded-2xl border bg-card p-3 shadow-2xs flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search Bar */}
        <div className="relative flex-1 md:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari SPK / Order / Operator..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-9 pl-8 pr-8 text-xs rounded-xl border-border/80 focus-visible:ring-1"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
              Filter:
            </span>
            {/* Filter Stage */}
            <Select value={selectedStage} onValueChange={onStageChange}>
              <SelectTrigger className="h-9 text-xs min-w-37.5 rounded-xl bg-background border-border/80">
                <SelectValue placeholder="Semua Tahap" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Semua Tahap</SelectItem>
                <SelectItem value="SCREEN_PREP">
                  1. Afdruk & Screen Prep
                </SelectItem>
                <SelectItem value="SETUP">2. Setting Meja & Tinta</SelectItem>
                <SelectItem value="PRINTING">3. Gesut & Sablon</SelectItem>
                <SelectItem value="CURING">4. Curing & Press</SelectItem>
                <SelectItem value="QC_CHECK">5. Quality Control</SelectItem>
                <SelectItem value="PACKING">6. Packing & Packaging</SelectItem>
              </SelectContent>
            </Select>

            {/* Filter Status */}
            <Select value={selectedStatus} onValueChange={onStatusChange}>
              <SelectTrigger className="h-9 text-xs min-w-35 rounded-xl bg-background border-border/80">
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  <div className="flex items-center gap-2">
                    <List className="w-4 h-4 text-gray-500" />
                    <span>Semua Status</span>
                  </div>
                </SelectItem>

                <SelectItem value="PENDING">
                  <div className="flex items-center gap-2">
                    <Hourglass className="w-4 h-4 text-yellow-500" />
                    <span>Pending</span>
                  </div>
                </SelectItem>

                <SelectItem value="IN_PROGRESS">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-500" />
                    <span>Sedang Dikerjakan</span>
                  </div>
                </SelectItem>

                <SelectItem value="DONE">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Selesai</span>
                  </div>
                </SelectItem>

                <SelectItem value="SKIPPED">
                  <div className="flex items-center gap-2">
                    <SkipForward className="w-4 h-4 text-gray-400" />
                    <span>Dilewati</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reset Filters Button */}
          {isFiltered && onResetFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="h-9 px-3 text-xs gap-1.5 rounded-xl border-dashed hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset Filter</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
