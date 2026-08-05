import type { Order, OrderStatus } from "@/types/entities/order.types";

export type ColumnId = OrderStatus;

export type Column = {
  id: ColumnId;
  title: string;
  description?: string;
  badgeColor?: string;
};

export type Task = {
  id: string; // Order UUID
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  sablonTechnique?: string;
  totalAmount: number;
  deadline?: string;
  itemCount: number;
  notes?: string;
  status: OrderStatus;
  rawOrder: Order;
};

export type BoardState = Record<ColumnId, Task[]>;
