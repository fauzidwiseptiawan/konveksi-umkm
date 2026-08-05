"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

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
  allLabel?: string;
  className?: string;
}

export function DataTableFacetedFilter({
  title,
  value,
  options,
  onChange,
  allLabel,
  className,
}: DataTableFacetedFilterProps) {
  const defaultAllLabel = allLabel || `Semua ${title}`;

  const hasAllOption = useMemo(
    () => options.some((opt) => opt.value === "ALL"),
    [options],
  );

  const fullOptions = useMemo(() => {
    if (hasAllOption) return options;
    return [{ label: defaultAllLabel, value: "ALL" }, ...options];
  }, [options, hasAllOption, defaultAllLabel]);

  const currentValue = !value || value === "" ? "ALL" : value;

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <Select value={currentValue} onValueChange={onChange}>
        <SelectTrigger className="h-9 min-w-32.5 max-w-50 border-dashed text-xs shadow-none">
          <SelectValue placeholder={defaultAllLabel} />
        </SelectTrigger>
        <SelectContent side="bottom" align="start">
          {fullOptions.map((option) => {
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
