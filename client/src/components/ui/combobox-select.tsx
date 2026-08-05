"use client";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import * as React from "react";

export interface ComboboxOption {
  value: string;
  label: string;
  sublabel?: string;
  searchValue?: string;
}

export interface ComboboxSelectProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
}

export function ComboboxSelect({
  options,
  value,
  onValueChange,
  placeholder = "Pilih item...",
  searchPlaceholder = "Cari item...",
  emptyText = "Tidak ada item ditemukan.",
  disabled = false,
  className,
  triggerClassName,
}: ComboboxSelectProps) {
  const [open, setOpen] = React.useState(false);

  const selectedOption = React.useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value],
  );

  const selectedDisplayText = selectedOption
    ? selectedOption.sublabel
      ? `${selectedOption.label} (${selectedOption.sublabel})`
      : selectedOption.label
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "w-full justify-between text-xs h-9 px-3 font-normal bg-background hover:bg-accent/50 transition-colors border-input shadow-2xs rounded-lg min-w-0",
            !value && "text-muted-foreground",
            triggerClassName,
            className,
          )}
        >
          <span
            className="truncate text-left min-w-0 flex-1 mr-2"
            title={selectedOption ? selectedDisplayText : undefined}
          >
            {selectedOption ? (
              <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full truncate">
                <span className="font-semibold text-foreground truncate min-w-0 shrink">
                  {selectedOption.label}
                </span>
                {selectedOption.sublabel && (
                  <span className="text-[11px] text-muted-foreground truncate shrink-0">
                    ({selectedOption.sublabel})
                  </span>
                )}
              </span>
            ) : (
              placeholder
            )}
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 opacity-50 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) min-w-70 max-w-[calc(100vw-2rem)] p-0 shadow-lg rounded-xl overflow-hidden border border-border"
        align="start"
      >
        <Command className="w-full">
          <CommandInput
            placeholder={searchPlaceholder}
            className="text-xs h-9"
          />
          <CommandList className="max-h-60 p-1">
            <CommandEmpty className="py-4 text-center text-xs text-muted-foreground">
              {emptyText}
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = value === option.value;
                const searchString =
                  option.searchValue ||
                  `${option.label} ${option.sublabel || ""}`;
                return (
                  <CommandItem
                    key={option.value}
                    value={searchString}
                    onSelect={() => {
                      onValueChange(option.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "text-xs flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-colors my-0.5 min-w-0",
                      isSelected
                        ? "bg-primary/10 text-primary font-semibold"
                        : "hover:bg-accent",
                    )}
                  >
                    <div className="flex flex-col min-w-0 flex-1 pr-2">
                      <span className="font-medium text-foreground whitespace-normal wrap-break-word leading-tight">
                        {option.label}
                      </span>
                      {option.sublabel && (
                        <span className="text-[10px] text-muted-foreground whitespace-normal wrap-break-word mt-0.5">
                          {option.sublabel}
                        </span>
                      )}
                    </div>
                    <Check
                      className={cn(
                        "size-3.5 shrink-0 text-primary transition-opacity ml-2.5",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
