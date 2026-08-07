"use client";

import * as React from "react";

import { subDays } from "date-fns";
import type { DateRange } from "react-day-picker";

import { DatePicker } from "@/components/ui/date-picker";

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (value: DateRange | undefined) => void;
  className?: string;
  placeholder?: string;
}

export function DateRangePicker({ value, onChange, className, placeholder }: DateRangePickerProps) {
  const [internalDateRange, setInternalDateRange] = React.useState<DateRange | undefined>(() => {
    const to = new Date();
    const from = subDays(to, 29);
    return { from, to };
  });

  const dateRange = value ?? internalDateRange;

  const handleDateChange = (nextValue: DateRange | undefined) => {
    if (!value) {
      setInternalDateRange(nextValue);
    }
    onChange?.(nextValue);
  };

  return (
    <DatePicker
      mode="range"
      value={dateRange}
      onChange={handleDateChange}
      className={className}
      placeholder={placeholder ?? "Pilih rentang tanggal"}
    />
  );
}
