import { useMutation, useQueryClient } from "@tanstack/react-query";

import { rawMaterialQueries } from "./use-raw-material-queries";
import { stockMovementsService } from "@/services/stock-movements.service";
import type {
  CreateStockMovementInput,
  QueryStockMovementParams,
  StockMovement,
} from "@/types/entities/stock-movement.types";

import { createCrudQueries } from "./use-crud-queries";

export const stockMovementQueries = createCrudQueries<
  StockMovement,
  CreateStockMovementInput,
  Partial<CreateStockMovementInput>,
  QueryStockMovementParams
>("stock-movements");

export const {
  useList: useStockMovements,
  useDetail: useStockMovement,
} = stockMovementQueries;

export function useCreateStockMovement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateStockMovementInput) => {
      const result = await stockMovementsService.create(data);
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockMovementQueries.queryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: rawMaterialQueries.queryKeys.lists() });
    },
  });
}
