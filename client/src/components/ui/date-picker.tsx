"use client";

import * as React from "react";
import { format, parse, isValid, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type DatePickerMode = "date" | "datetime" | "month" | "year" | "range";

export interface DatePickerProps {
  mode?: DatePickerMode;
  value?: Date | string | number | DateRange | null;
  onChange?: (value: any) => void;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  id?: string;
  formatPattern?: string;
  minYear?: number;
  maxYear?: number;
}

// Helper parsing value into Date object safely
function toDate(val: any): Date | undefined {
  if (!val) return undefined;
  if (val instanceof Date) return isValid(val) ? val : undefined;
  if (typeof val === "number") {
    const d = new Date(val, 0, 1);
    return isValid(d) ? d : undefined;
  }
  if (typeof val === "string") {
    if (val.trim() === "") return undefined;
    const isoDate = parseISO(val);
    if (isValid(isoDate)) return isoDate;
    const ymd = parse(val, "yyyy-MM-dd", new Date());
    if (isValid(ymd)) return ymd;
    const ym = parse(val, "yyyy-MM", new Date());
    if (isValid(ym)) return ym;
    const y = parse(val, "yyyy", new Date());
    if (isValid(y)) return y;
  }
  return undefined;
}

// Helper formatting date to standard string according to mode
function formatOutput(date: Date | undefined, mode: DatePickerMode, timeStr?: string): any {
  if (!date || !isValid(date)) return "";
  if (mode === "date") {
    return format(date, "yyyy-MM-dd");
  }
  if (mode === "datetime") {
    const time = timeStr || format(date, "HH:mm");
    return `${format(date, "yyyy-MM-dd")}T${time}`;
  }
  if (mode === "month") {
    return format(date, "yyyy-MM");
  }
  if (mode === "year") {
    return format(date, "yyyy");
  }
  return date;
}

const INDONESIAN_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

export function DatePicker({
  mode = "date",
  value,
  onChange,
  placeholder,
  disabled = false,
  clearable = true,
  className,
  id,
  formatPattern,
  minYear = 1970,
  maxYear = 2050,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Convert input value to working Date or DateRange
  const selectedDate = React.useMemo(() => {
    if (mode === "range") {
      if (value && typeof value === "object" && !("getTime" in value)) {
        const rangeVal = value as DateRange;
        return {
          from: toDate(rangeVal.from),
          to: toDate(rangeVal.to),
        };
      }
      return undefined;
    }
    return toDate(value);
  }, [value, mode]);

  // Internal view navigation mode inside popover ("calendar" | "month" | "year")
  const [subView, setSubView] = React.useState<"calendar" | "month" | "year">("calendar");

  // Controlled active month/year for Calendar view
  const [activeMonth, setActiveMonth] = React.useState<Date>(() => {
    return (selectedDate instanceof Date ? selectedDate : new Date());
  });

  React.useEffect(() => {
    if (selectedDate instanceof Date) {
      setActiveMonth(selectedDate);
    }
  }, [selectedDate]);

  // Reset view when opening popover
  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setSubView("calendar");
      if (selectedDate instanceof Date) {
        setActiveMonth(selectedDate);
      }
    }
  };

  // Time state for datetime mode
  const [timeValue, setTimeValue] = React.useState<string>(() => {
    if (mode === "datetime" && selectedDate && selectedDate instanceof Date) {
      return format(selectedDate, "HH:mm");
    }
    return "09:00";
  });

  React.useEffect(() => {
    if (mode === "datetime" && selectedDate && selectedDate instanceof Date) {
      setTimeValue(format(selectedDate, "HH:mm"));
    }
  }, [selectedDate, mode]);

  // Year view pagination state
  const currentYear = activeMonth.getFullYear();
  const [yearPageStart, setYearPageStart] = React.useState<number>(() => {
    return Math.floor(currentYear / 12) * 12;
  });

  // Label display logic with FULL Month Name ("dd MMMM yyyy")
  const displayLabel = React.useMemo(() => {
    if (mode === "range") {
      const range = selectedDate as DateRange | undefined;
      if (!range?.from) return placeholder ?? "Pilih rentang tanggal";
      if (!range.to) return format(range.from, formatPattern ?? "dd MMMM yyyy", { locale: localeId });
      return `${format(range.from, formatPattern ?? "dd MMMM yyyy", { locale: localeId })} - ${format(
        range.to,
        formatPattern ?? "dd MMMM yyyy",
        { locale: localeId }
      )}`;
    }

    const date = selectedDate as Date | undefined;
    if (!date) {
      if (placeholder) return placeholder;
      if (mode === "datetime") return "Pilih tanggal & waktu";
      if (mode === "month") return "Pilih bulan";
      if (mode === "year") return "Pilih tahun";
      return "Pilih tanggal";
    }

    if (mode === "datetime") {
      const pattern = formatPattern ?? "dd MMMM yyyy, HH:mm";
      return format(date, pattern, { locale: localeId });
    }
    if (mode === "month") {
      const pattern = formatPattern ?? "MMMM yyyy";
      return format(date, pattern, { locale: localeId });
    }
    if (mode === "year") {
      const pattern = formatPattern ?? "yyyy";
      return format(date, pattern, { locale: localeId });
    }

    const pattern = formatPattern ?? "dd MMMM yyyy";
    return format(date, pattern, { locale: localeId });
  }, [selectedDate, mode, placeholder, formatPattern]);

  // Handlers
  const handleSelectDate = (date: Date | undefined) => {
    if (!date) {
      onChange?.("");
      return;
    }

    if (mode === "datetime") {
      const formatted = formatOutput(date, "datetime", timeValue);
      onChange?.(formatted);
    } else {
      const formatted = formatOutput(date, mode);
      onChange?.(formatted);
      setOpen(false);
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setTimeValue(newTime);
    const date = (selectedDate as Date) || new Date();
    const formatted = formatOutput(date, "datetime", newTime);
    onChange?.(formatted);
  };

  const handleSelectMonthInSubView = (monthIdx: number) => {
    const nextDate = new Date(activeMonth.getFullYear(), monthIdx, 1);
    setActiveMonth(nextDate);
    if (mode === "month") {
      const formatted = formatOutput(nextDate, "month");
      onChange?.(formatted);
      setOpen(false);
    } else {
      setSubView("calendar");
    }
  };

  const handleSelectYearInSubView = (yr: number) => {
    const nextDate = new Date(yr, activeMonth.getMonth(), 1);
    setActiveMonth(nextDate);
    if (mode === "year") {
      const formatted = formatOutput(nextDate, "year");
      onChange?.(formatted);
      setOpen(false);
    } else if (mode === "month") {
      setSubView("month");
    } else {
      setSubView("calendar");
    }
  };

  const handleSelectRange = (range: DateRange | undefined) => {
    if (!range) {
      onChange?.(undefined);
      return;
    }
    const formattedRange = {
      from: range.from ? format(range.from, "yyyy-MM-dd") : undefined,
      to: range.to ? format(range.to, "yyyy-MM-dd") : undefined,
    };
    onChange?.(formattedRange);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(mode === "range" ? undefined : "");
  };

  const hasValue = Boolean(
    mode === "range"
      ? (selectedDate as DateRange)?.from
      : selectedDate
  );

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          data-empty={!hasValue}
          className={cn(
            "w-full justify-between text-left font-normal h-9 px-3 text-xs shadow-xs rounded-lg transition-colors",
            "data-[empty=true]:text-muted-foreground",
            className
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <CalendarIcon className="size-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{displayLabel}</span>
          </div>

          {clearable && hasValue && !disabled ? (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  handleClear(e as any);
                }
              }}
              className="text-muted-foreground hover:text-foreground p-0.5 rounded-xs transition-colors shrink-0 cursor-pointer"
            >
              <X className="size-3.5" />
            </span>
          ) : (
            mode === "datetime" && <Clock className="size-3.5 text-muted-foreground/60 shrink-0" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0 shadow-lg rounded-xl overflow-hidden border" align="start">
        {/* Mode 1 & 2: Standard Single Date / Datetime */}
        {(mode === "date" || mode === "datetime") && (
          <div className="p-2 space-y-1">
            {subView === "calendar" && (
              <>
                {/* Unified Minimalist Header Bar */}
                <div className="flex items-center justify-between px-3 pt-2 pb-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setActiveMonth(new Date(activeMonth.getFullYear(), activeMonth.getMonth() - 1, 1))}
                    className="h-7 w-7 rounded-md hover:bg-accent"
                    title="Bulan Sebelumnya"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>

                  <div className="flex items-center gap-1.5 font-semibold text-sm">
                    <button
                      type="button"
                      onClick={() => setSubView("month")}
                      className="hover:text-primary transition-colors cursor-pointer"
                      title="Klik untuk memilih Bulan"
                    >
                      {INDONESIAN_MONTHS[activeMonth.getMonth()]}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubView("year")}
                      className="hover:text-primary transition-colors cursor-pointer"
                      title="Klik untuk memilih Tahun"
                    >
                      {activeMonth.getFullYear()}
                    </button>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setActiveMonth(new Date(activeMonth.getFullYear(), activeMonth.getMonth() + 1, 1))}
                    className="h-7 w-7 rounded-md hover:bg-accent"
                    title="Bulan Berikutnya"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>

                <Calendar
                  mode="single"
                  locale={localeId}
                  month={activeMonth}
                  onMonthChange={setActiveMonth}
                  selected={selectedDate as Date | undefined}
                  onSelect={handleSelectDate}
                  classNames={{
                    month_caption: "hidden",
                    nav: "hidden",
                  }}
                />

                {mode === "datetime" && (
                  <div className="flex items-center justify-between border-t pt-2.5 px-2 mt-1">
                    <label htmlFor="time-picker" className="text-xs font-semibold flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="size-3.5" /> Jam & Menit
                    </label>
                    <input
                      id="time-picker"
                      type="time"
                      value={timeValue}
                      onChange={handleTimeChange}
                      className="h-8 px-2.5 py-1 border rounded-md text-xs font-mono bg-background focus:outline-hidden focus:ring-1 focus:ring-primary shadow-xs"
                    />
                  </div>
                )}
              </>
            )}

            {subView === "month" && (
              <div className="p-2.5 w-72 space-y-2">
                <div className="flex items-center justify-between border-b pb-2 px-1">
                  <button
                    type="button"
                    className="text-sm font-semibold hover:text-primary transition-colors cursor-pointer"
                    onClick={() => {
                      setYearPageStart(Math.floor(activeMonth.getFullYear() / 12) * 12);
                      setSubView("year");
                    }}
                  >
                    Tahun {activeMonth.getFullYear()}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setSubView("calendar")}
                    title="Kembali ke Kalender"
                    className="h-7 w-7 rounded-md"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {INDONESIAN_MONTHS.map((name, idx) => {
                    const isSelected = activeMonth.getMonth() === idx;
                    return (
                      <Button
                        key={name}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        className="text-xs h-9 justify-center px-1 font-medium"
                        onClick={() => handleSelectMonthInSubView(idx)}
                      >
                        {name}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {subView === "year" && (
              <div className="p-2.5 w-72 space-y-2">
                <div className="flex items-center justify-between border-b pb-2 px-1">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setYearPageStart((y) => Math.max(minYear, y - 12))}
                      disabled={yearPageStart <= minYear}
                      className="h-7 w-7 rounded-md"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <span className="text-xs font-semibold">
                      {yearPageStart} - {Math.min(maxYear, yearPageStart + 11)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setYearPageStart((y) => Math.min(maxYear - 11, y + 12))}
                      disabled={yearPageStart + 11 >= maxYear}
                      className="h-7 w-7 rounded-md"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setSubView("month")}
                    title="Kembali ke Bulan"
                    className="h-7 w-7 rounded-md"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => {
                    if (yr > maxYear) return null;
                    const isSelected = activeMonth.getFullYear() === yr;
                    return (
                      <Button
                        key={yr}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        className="text-xs h-9 font-medium"
                        onClick={() => handleSelectYearInSubView(yr)}
                      >
                        {yr}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mode 3: Dedicated Month & Year Picker */}
        {mode === "month" && (
          <div className="p-3 w-72 space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setActiveMonth(new Date(activeMonth.getFullYear() - 1, activeMonth.getMonth(), 1))}
                disabled={activeMonth.getFullYear() <= minYear}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-sm font-bold">{activeMonth.getFullYear()}</span>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setActiveMonth(new Date(activeMonth.getFullYear() + 1, activeMonth.getMonth(), 1))}
                disabled={activeMonth.getFullYear() >= maxYear}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {INDONESIAN_MONTHS.map((name, idx) => {
                const isSelected =
                  selectedDate instanceof Date &&
                  selectedDate.getFullYear() === activeMonth.getFullYear() &&
                  selectedDate.getMonth() === idx;
                return (
                  <Button
                    key={name}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className="text-xs h-9 justify-center px-1 font-medium"
                    onClick={() => handleSelectMonthInSubView(idx)}
                  >
                    {name}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode 4: Dedicated Year Only Picker */}
        {mode === "year" && (
          <div className="p-3 w-72 space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setYearPageStart((y) => Math.max(minYear, y - 12))}
                disabled={yearPageStart <= minYear}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-xs font-semibold text-muted-foreground">
                {yearPageStart} - {Math.min(maxYear, yearPageStart + 11)}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setYearPageStart((y) => Math.min(maxYear - 11, y + 12))}
                disabled={yearPageStart + 11 >= maxYear}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => {
                if (yr > maxYear) return null;
                const isSelected =
                  selectedDate instanceof Date && selectedDate.getFullYear() === yr;
                return (
                  <Button
                    key={yr}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className="text-xs h-9 font-medium"
                    onClick={() => handleSelectYearInSubView(yr)}
                  >
                    {yr}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode 5: Date Range Picker */}
        {mode === "range" && (
          <div className="p-2">
            <Calendar
              mode="range"
              locale={localeId}
              selected={selectedDate as DateRange | undefined}
              onSelect={handleSelectRange}
              numberOfMonths={2}
              captionLayout="label"
              formatters={{
                formatCaption: (date) => format(date, "MMMM yyyy", { locale: localeId }),
              }}
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
