import type { Order } from "@/types/entities/order.types";
import { EMPTY_BOARD_STATE } from "./kanban-constants";
import type { BoardState, Task } from "./types";

export function ordersToBoardState(orders: Order[] = []): BoardState {
  const board: BoardState = {
    PENDING: [],
    CONFIRMED: [],
    DESIGN: [],
    IN_PRODUCTION: [],
    QC: [],
    READY: [],
    DELIVERED: [],
    CANCELLED: [],
  };

  for (const order of orders) {
    const task: Task = {
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customer?.name || "Pelanggan Umum",
      customerPhone: order.customer?.phone,
      sablonTechnique: order.sablonTechnique || undefined,
      totalAmount: Number(order.totalAmount || 0),
      deadline: order.deadline || undefined,
      itemCount: order.items?.length || order._count?.items || 0,
      notes: order.notes || undefined,
      status: order.status,
      rawOrder: order,
    };

    if (board[order.status]) {
      board[order.status].push(task);
    } else {
      board.PENDING.push(task);
    }
  }

  return board;
}
