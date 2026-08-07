import { type UseQueryOptions, keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createCrudService, type ListResponse } from "@/services/crud.service";
import type { ListQueryParams } from "@/types/api.types";

export function createCrudQueries<
  TEntity extends { id: string },
  TCreate = Partial<TEntity>,
  TUpdate = Partial<TEntity>,
  TQuery extends ListQueryParams = ListQueryParams,
>(resource: string) {
  const service = createCrudService<TEntity, TCreate, TUpdate, TQuery>(resource);

  const queryKeys = {
    all: [resource] as const,
    lists: () => [...queryKeys.all, "list"] as const,
    list: (params?: TQuery) => [...queryKeys.lists(), params] as const,
    details: () => [...queryKeys.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.details(), id] as const,
  };

  // Hook: List dengan pagination & smooth transitions
  function useList(
    params?: TQuery,
    options?: Omit<UseQueryOptions<ListResponse<TEntity>, Error, ListResponse<TEntity>>, "queryKey" | "queryFn">,
  ) {
    return useQuery({
      queryKey: queryKeys.list(params),
      queryFn: async () => {
        const result = await service.getAll(params);
        const resAny = result as any;
        if (resAny && Array.isArray(resAny.data) && resAny.meta) {
          return {
            data: resAny.data,
            meta: resAny.meta,
          } as ListResponse<TEntity>;
        }
        if (resAny?.data && Array.isArray(resAny.data.data) && resAny.data.meta) {
          return resAny.data as ListResponse<TEntity>;
        }
        if (Array.isArray(resAny?.data)) {
          return {
            data: resAny.data,
            meta: resAny?.meta || { page: 1, limit: 10, total: resAny.data.length, totalPages: 1 },
          } as ListResponse<TEntity>;
        }
        return (resAny as ListResponse<TEntity>) || { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 1 } };
      },
      placeholderData: keepPreviousData,
      ...options,
    });
  }

  // Hook: Detail by ID
  function useDetail(id: string, options?: Omit<UseQueryOptions<TEntity, Error, TEntity>, "queryKey" | "queryFn">) {
    return useQuery({
      queryKey: queryKeys.detail(id),
      queryFn: async () => {
        const result = await service.getById(id);
        return result.data;
      },
      enabled: Boolean(id),
      ...options,
    });
  }

  // Hook: Create
  function useCreate() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async (data: TCreate) => {
        const result = await service.create(data);
        return result.data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      },
    });
  }

  // Hook: Update
  function useUpdate() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: TUpdate }) => {
        const result = await service.update(id, data);
        return result.data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: queryKeys.detail(variables.id),
        });
      },
    });
  }

  // Hook: Delete
  function useDelete() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async (id: string) => {
        const result = await service.delete(id);
        return result.data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      },
    });
  }

  return {
    queryKeys,
    useList,
    useDetail,
    useCreate,
    useUpdate,
    useDelete,
    service,
  };
}
