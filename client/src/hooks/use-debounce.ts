import * as React from "react";

/**
 * Hook custom untuk men-debounce nilai (seperti filter input, query params, pencarian)
 * @param value Nilai yang ingin di-debounce
 * @param delay Waktu tunda dalam milidetik (default 300ms)
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
