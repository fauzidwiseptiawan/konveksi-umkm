import type { CreateProductInput, Product, UpdateProductInput } from "@/types/entities/product.types";

import { createCrudQueries } from "./use-crud-queries";

export const productQueries = createCrudQueries<Product, CreateProductInput, UpdateProductInput>("products");

export const {
  useList: useProducts,
  useDetail: useProduct,
  useCreate: useCreateProduct,
  useUpdate: useUpdateProduct,
  useDelete: useDeleteProduct,
} = productQueries;
