import type { ListQueryParams, PaginationMeta } from "@/types/api.types";

import { apiClient } from "./api-client";

export interface ListResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export function createCrudService<
  TEntity,
  TCreate = Partial<TEntity>,
  TUpdate = Partial<TEntity>,
  TQuery extends ListQueryParams = ListQueryParams,
>(resource: string) {
  const basePath = `/${resource}`;

  return {
    getAll: (params?: TQuery) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            searchParams.set(key, String(value));
          }
        });
      }
      const queryString = searchParams.toString();
      const url = queryString ? `${basePath}?${queryString}` : basePath;
      return apiClient<ListResponse<TEntity>>(url);
    },

    getById: (id: string) => apiClient<TEntity>(`${basePath}/${id}`),

    create: (data: TCreate) =>
      apiClient<TEntity>(basePath, {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: TUpdate) =>
      apiClient<TEntity>(`${basePath}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      apiClient<{ message: string }>(`${basePath}/${id}`, {
        method: "DELETE",
      }),
  };
}
