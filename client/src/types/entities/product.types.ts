export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  unit: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateProductInput {
  name: string;
  sku: string;
  price: number;
  unit: string;
  description?: string;
  status?: "ACTIVE" | "INACTIVE";
}

export interface UpdateProductInput {
  name?: string;
  sku?: string;
  price?: number;
  unit?: string;
  description?: string;
  status?: "ACTIVE" | "INACTIVE";
}
