import * as React from "react";
import { Filter, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export interface CalendarFilterState {
  searchQuery: string;
  category: string; // "all" | "deadline" | "ordered" | "production"
  status: string; // "all" | OrderStatus
}

interface CalendarSidebarFilterProps {
  filters: CalendarFilterState;
  onFilterChange: (newFilters: CalendarFilterState) => void;
}

export function CalendarSidebarFilter({
  filters,
  onFilterChange,
}: CalendarSidebarFilterProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, searchQuery: e.target.value });
  };

  const handleCategoryChange = (categoryKey: string) => {
    onFilterChange({ ...filters, category: categoryKey });
  };

  const handleStatusChange = (statusVal: string) => {
    onFilterChange({ ...filters, status: statusVal });
  };

  const handleReset = () => {
    onFilterChange({ searchQuery: "", category: "all", status: "all" });
  };

  const isFiltered = filters.searchQuery !== "" || filters.category !== "all" || filters.status !== "all";

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3 shadow-none">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-medium text-xs text-muted-foreground uppercase tracking-wider">
          <Filter className="size-3.5" /> Filter Kalender
        </span>
        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={handleReset} className="h-6 px-1.5 text-xs text-muted-foreground hover:text-foreground">
            <X className="size-3 mr-1" /> Reset
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
        <Input
          placeholder="Cari customer atau No. Order..."
          value={filters.searchQuery}
          onChange={handleSearchChange}
          className="h-8 pl-8 text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { key: "all", label: "Semua Kategori" },
          { key: "deadline", label: "📦 Deadline" },
          { key: "ordered", label: "🛒 Order Masuk" },
          { key: "production", label: "⚙️ Tahap Produksi" },
        ].map((item) => (
          <Badge
            key={item.key}
            variant={filters.category === item.key ? "default" : "outline"}
            className="cursor-pointer select-none text-[11px] py-0.5"
            onClick={() => handleCategoryChange(item.key)}
          >
            {item.label}
          </Badge>
        ))}
      </div>

      <div className="pt-1">
        <Select value={filters.status} onValueChange={handleStatusChange}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Pilih Status Order" />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectItem value="all">Semua Status Order</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="CONFIRMED">Dikonfirmasi</SelectItem>
            <SelectItem value="DESIGN">Approval Desain</SelectItem>
            <SelectItem value="IN_PRODUCTION">Dalam Produksi</SelectItem>
            <SelectItem value="QC">QC Check</SelectItem>
            <SelectItem value="READY">Siap Kirim</SelectItem>
            <SelectItem value="DELIVERED">Terkirim</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
