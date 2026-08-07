import type { RawMaterial } from "./raw-material.types";

export type StockMovementType = "IN" | "OUT" | "WASTE";

export interface StockMovementOrder {
  id: string;
  orderNumber: string;
  customer?: {
    id: string;
    name: string;
    email?: string | null;
  };
}

export interface StockMovement {
  id: string;
  rawMaterialId: string;
  orderId?: string | null;
  type: StockMovementType;
  quantity: number;
  notes?: string | null;
  movedAt: string;
  createdAt: string;
  rawMaterial?: RawMaterial;
  order?: StockMovementOrder | null;
}

export interface CreateStockMovementInput {
  rawMaterialId: string;
  type: StockMovementType;
  quantity: number;
  notes?: string;
  movedAt?: string;
}

export interface QueryStockMovementParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  type?: StockMovementType;
  rawMaterialId?: string;
  orderId?: string;
}
