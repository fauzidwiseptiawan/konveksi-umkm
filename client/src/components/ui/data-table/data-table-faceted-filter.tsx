"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface FilterOption {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface DataTableFacetedFilterProps {
  title: string;
  value?: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function DataTableFacetedFilter({
  title,
  value = "ALL",
  options,
  onChange,
  className,
}: DataTableFacetedFilterProps) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-9 min-w-32.5 max-w-50 border-dashed text-xs shadow-none">
          <SelectValue placeholder={title} />
        </SelectTrigger>
        <SelectContent side="bottom" align="start">
          {options.map((option) => {
            const Icon = option.icon;
            return (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                <div className="flex items-center gap-2">
                  {Icon && <Icon className="size-3.5 text-muted-foreground" />}
                  <span>{option.label}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
