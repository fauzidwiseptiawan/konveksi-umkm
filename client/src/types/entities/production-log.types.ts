import type { Order } from "./order.types";

export type ProductionStage =
  | "SCREEN_PREP"
  | "SETUP"
  | "PRINTING"
  | "CURING"
  | "QC_CHECK"
  | "PACKING";

export type ProductionStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "DONE"
  | "SKIPPED";

export interface ProductionLogStaff {
  id: string;
  name: string;
  email: string;
}

export interface ProductionLog {
  id: string;
  orderId: string;
  stage: ProductionStage;
  status: ProductionStatus;
  staffId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  order?: Order;
  staff?: ProductionLogStaff | null;
}

export interface QueryProductionLogParams {
  page?: number;
  limit?: number;
  sort?: "createdAt" | "stage" | "status";
  order?: "asc" | "desc";
  orderId?: string;
  stage?: ProductionStage;
  status?: ProductionStatus;
  include?: boolean;
}

export interface UpdateProductionLogDto {
  status: ProductionStatus;
  staffId?: string;
  notes?: string;
}

export interface ProductionLogsResponse {
  data: ProductionLog[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
