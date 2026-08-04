import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/services/api-client";
import type {
  AdjustStockInput,
  CreateRawMaterialInput,
  RawMaterial,
  UpdateRawMaterialInput,
} from "@/types/entities/raw-material.types";

import { createCrudQueries } from "./use-crud-queries";

export const rawMaterialQueries = createCrudQueries<RawMaterial, CreateRawMaterialInput, UpdateRawMaterialInput>(
  "raw-materials",
);

export const {
  useList: useRawMaterials,
  useDetail: useRawMaterial,
  useCreate: useCreateRawMaterial,
  useUpdate: useUpdateRawMaterial,
  useDelete: useDeleteRawMaterial,
} = rawMaterialQueries;

export function useAdjustRawMaterialStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: AdjustStockInput }) => {
      const result = await apiClient<RawMaterial>(`/raw-materials/${id}/stock`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rawMaterialQueries.queryKeys.lists() });
    },
  });
}
