"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface NumberInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  value?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  formatThousands?: boolean;
  prefixText?: string;
  suffixText?: string;
  className?: string;
}

function formatThousandsString(num: number | undefined): string {
  if (num === undefined || num === null || isNaN(num)) return "";
  return new Intl.NumberFormat("id-ID").format(num);
}

export function NumberInput({
  value,
  onValueChange,
  min = 0,
  max,
  formatThousands = false,
  prefixText,
  suffixText,
  className,
  disabled,
  placeholder,
  id,
  ...props
}: NumberInputProps) {
  const [isFocused, setIsFocused] = React.useState(false);
  const [displayValue, setDisplayValue] = React.useState<string>(() => {
    if (value === undefined || value === null || isNaN(value)) return "";
    return formatThousands ? formatThousandsString(value) : String(value);
  });

  // Sync internal displayValue when external value changes while input is not active
  React.useEffect(() => {
    if (!isFocused) {
      if (value === undefined || value === null || isNaN(value)) {
        setDisplayValue("");
      } else {
        setDisplayValue(formatThousands ? formatThousandsString(value) : String(value));
      }
    }
  }, [value, formatThousands, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawInput = e.target.value;

    if (formatThousands) {
      // Remove any non-digit characters
      const digitsOnly = rawInput.replace(/\D/g, "");
      if (digitsOnly === "") {
        setDisplayValue("");
        onValueChange?.(0);
        return;
      }

      const parsed = parseInt(digitsOnly, 10);
      let clamped = isNaN(parsed) ? 0 : parsed;
      if (min !== undefined && clamped < min) clamped = min;
      if (max !== undefined && clamped > max) clamped = max;

      setDisplayValue(formatThousandsString(clamped));
      onValueChange?.(clamped);
    } else {
      // Plain integer / decimal mode (no thousand dots, digits only)
      const digitsOnly = rawInput.replace(/\D/g, "");
      if (digitsOnly === "") {
        setDisplayValue("");
        onValueChange?.(0);
        return;
      }

      const parsed = parseInt(digitsOnly, 10);
      let clamped = isNaN(parsed) ? 0 : parsed;
      if (min !== undefined && clamped < min) clamped = min;
      if (max !== undefined && clamped > max) clamped = max;

      setDisplayValue(String(clamped));
      onValueChange?.(clamped);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    props.onBlur?.(e);

    if (value !== undefined && value !== null && !isNaN(value)) {
      setDisplayValue(formatThousands ? formatThousandsString(value) : String(value));
    } else {
      setDisplayValue("");
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  return (
    <div
      className={cn(
        "relative flex h-9 w-full min-w-0 items-center rounded-lg border border-input bg-background shadow-2xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40",
        disabled && "opacity-50 pointer-events-none bg-muted/50",
        className
      )}
    >
      {/* Optional Prefix */}
      {prefixText && (
        <span className="flex items-center px-2.5 text-xs font-semibold text-muted-foreground select-none border-r border-border/60 bg-muted/40 h-full rounded-l-lg shrink-0">
          {prefixText}
        </span>
      )}

      {/* Main Input Element: Always type="text" + inputMode="numeric" to suppress native spinner arrows */}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          "h-full w-full min-w-0 bg-transparent px-2.5 py-1 text-xs outline-none transition-colors placeholder:text-muted-foreground",
          formatThousands && "font-mono font-medium"
        )}
        {...props}
      />

      {/* Optional Suffix */}
      {suffixText && (
        <span className="flex items-center px-2.5 text-xs font-medium text-muted-foreground select-none border-l border-border/60 bg-muted/40 h-full rounded-r-lg shrink-0">
          {suffixText}
        </span>
      )}
    </div>
  );
}
