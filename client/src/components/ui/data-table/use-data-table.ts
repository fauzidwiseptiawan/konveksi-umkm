"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ListQueryParams } from "@/types/api.types";

export interface UseDataTableOptions<TFilter extends Record<string, any> = Record<string, any>> {
  initialPage?: number;
  initialLimit?: number;
  initialSort?: string;
  initialOrder?: "asc" | "desc";
  initialSearch?: string;
  initialFilters?: TFilter;
  debounceMs?: number;
}

export function useDataTable<TFilter extends Record<string, any> = Record<string, any>>(
  options: UseDataTableOptions<TFilter> = {},
) {
  const {
    initialPage = 1,
    initialLimit = 10,
    initialSort = "createdAt",
    initialOrder = "desc",
    initialSearch = "",
    initialFilters = {} as TFilter,
    debounceMs = 300,
  } = options;

  const [page, setPage] = useState<number>(initialPage);
  const [limit, setLimit] = useState<number>(initialLimit);
  const [sort, setSort] = useState<string>(initialSort);
  const [order, setOrder] = useState<"asc" | "desc">(initialOrder);

  // Search state dengan debouncing
  const [searchInput, setSearchInput] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);

  // Filters state
  const [filters, setFilters] = useState<TFilter>(initialFilters);

  // Effect untuk debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, debounceMs);

    return () => {
      clearTimeout(handler);
    };
  }, [searchInput, debounceMs]);

  // Reset page ke 1 saat pencarian atau filter berubah
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters]);

  // Handler toggle sorting
  const handleSort = useCallback(
    (sortKey: string) => {
      if (sort === sortKey) {
        if (order === "asc") {
          setOrder("desc");
        } else {
          // Reset pengurutan ke default
          setSort(initialSort);
          setOrder(initialOrder);
        }
      } else {
        setSort(sortKey);
        setOrder("asc");
      }
    },
    [sort, order, initialSort, initialOrder],
  );

  // Handler set explicit sort & order (asc, desc, reset)
  const setSortOrder = useCallback(
    (sortKey: string, newOrder?: "asc" | "desc" | "reset") => {
      if (newOrder === "reset" || !newOrder) {
        setSort(initialSort);
        setOrder(initialOrder);
      } else {
        setSort(sortKey);
        setOrder(newOrder);
      }
    },
    [initialSort, initialOrder],
  );

  // Handler memperbarui filter individu
  const setFilter = useCallback(<K extends keyof TFilter>(key: K, value: TFilter[K]) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  // Handler reset semua filter & pencarian
  const resetFilters = useCallback(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setFilters(initialFilters);
    setPage(1);
    setSort(initialSort);
    setOrder(initialOrder);
  }, [initialFilters, initialSort, initialOrder]);

  // Konstruksi ListQueryParams yang bersih untuk backend API
  const queryParams = useMemo(() => {
    const params: ListQueryParams = {
      page,
      limit,
      sort,
      order,
    };

    if (debouncedSearch.trim()) {
      params.search = debouncedSearch.trim();
    }

    // Masukkan kustom filter opsional (abaikan nilai undefined/null/""/"ALL")
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "" && val !== "ALL") {
        params[key] = val;
      }
    });

    return params;
  }, [page, limit, sort, order, debouncedSearch, filters]);

  return {
    page,
    setPage,
    limit,
    setLimit,
    sort,
    setSort,
    order,
    setOrder,
    handleSort,
    setSortOrder,
    search: searchInput,
    setSearch: setSearchInput,
    debouncedSearch,
    filters,
    setFilter,
    setFilters,
    resetFilters,
    queryParams,
  };
}
