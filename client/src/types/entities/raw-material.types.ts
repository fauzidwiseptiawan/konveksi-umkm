export interface RawMaterial {
  id: string;
  name: string;
  code: string;
  unit: string;
  stock: number;
  minStock: number;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRawMaterialInput {
  name: string;
  code: string;
  unit: string;
  stock?: number;
  minStock?: number;
  description?: string;
}

export interface UpdateRawMaterialInput {
  name?: string;
  code?: string;
  unit?: string;
  stock?: number;
  minStock?: number;
  description?: string;
}

export interface AdjustStockInput {
  delta: number;
  note: string;
}
