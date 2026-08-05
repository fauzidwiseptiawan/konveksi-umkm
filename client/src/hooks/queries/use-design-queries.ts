import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { designsService } from "@/services/designs.service";
import type { ListQueryParams } from "@/types/api.types";
import type {
  CreateDesignInput,
  SaveDesignPlacementInput,
  UpdateDesignStatusInput,
} from "@/types/entities/design.types";

export const designKeys = {
  all: ["designs"] as const,
  lists: () => [...designKeys.all, "list"] as const,
  list: (params?: ListQueryParams) => [...designKeys.lists(), params] as const,
  detail: (id: string) => [...designKeys.all, "detail", id] as const,
};

export function useDesigns(params?: ListQueryParams) {
  return useQuery({
    queryKey: designKeys.list(params),
    queryFn: async () => {
      const res = await designsService.getAll(params);
      return res.data;
    },
    staleTime: 60 * 1000,
  });
}

export function useDesign(id: string) {
  return useQuery({
    queryKey: designKeys.detail(id),
    queryFn: async () => {
      const res = await designsService.getById(id);
      return res.data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateDesign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDesignInput) => designsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designKeys.all });
    },
  });
}

export function useUploadRevision() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      file,
      notes,
    }: {
      id: string;
      file: File;
      notes?: string;
    }) => designsService.uploadRevision(id, file, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designKeys.all });
    },
  });
}

export function useUploadVector() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      file,
      notes,
    }: {
      id: string;
      file: File;
      notes?: string;
    }) => designsService.uploadVector(id, file, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designKeys.all });
    },
  });
}

export function useSavePlacement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      revisionId,
      data,
    }: {
      revisionId: string;
      data: SaveDesignPlacementInput;
    }) => designsService.savePlacement(revisionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designKeys.all });
    },
  });
}

export function useChangeDesignStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateDesignStatusInput;
    }) => designsService.changeStatus(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designKeys.all });
    },
  });
}

export function useDeleteDesign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => designsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designKeys.all });
    },
  });
}
