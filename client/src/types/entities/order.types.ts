export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "DESIGN"
  | "IN_PRODUCTION"
  | "QC"
  | "READY"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
}

export interface OrderItemProduct {
  id: string;
  name: string;
  sku: string;
  unit: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  size?: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  notes?: string | null;
  product?: OrderItemProduct;
}

export interface OrderProductionLog {
  id: string;
  orderId: string;
  stage: string;
  staffId?: string | null;
  status: string;
  notes?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  notes?: string | null;
  totalAmount: number;
  sablonTechnique?: string | null;
  colorCount?: number | null;
  estimatedProductionTime?: string | null;
  materialStandard?: string | null;
  dpPercentage?: number | null;
  deadline?: string | null;
  orderedAt: string;
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: OrderCustomer;
  items?: OrderItem[];
  productionLogs?: OrderProductionLog[];
  design?: {
    id: string;
    status: string;
    activeVersion: number;
    revisions?: Array<{
      id: string;
      versionNumber: number;
      fileUrl: string;
      filePngUrl?: string | null;
      mimeType?: string | null;
    }>;
  } | null;
  _count?: {
    items?: number;
  };
}

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
  size?: string;
  notes?: string;
}

export interface CreateOrderInput {
  customerId: string;
  notes?: string;
  sablonTechnique?: string;
  colorCount?: number;
  deadline?: string;
  estimatedProductionTime?: string;
  materialStandard?: string;
  dpPercentage?: number;
  items: CreateOrderItemInput[];
}

export interface ChangeOrderStatusInput {
  status: OrderStatus;
  notes?: string;
}
