import type {
  CreateStockMovementInput,
  QueryStockMovementParams,
  StockMovement,
} from "@/types/entities/stock-movement.types";

import { createCrudService } from "./crud.service";

export const stockMovementsService = createCrudService<
  StockMovement,
  CreateStockMovementInput,
  Partial<CreateStockMovementInput>,
  QueryStockMovementParams
>("stock-movements");
