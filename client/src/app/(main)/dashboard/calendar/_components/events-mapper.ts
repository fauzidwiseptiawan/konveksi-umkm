import type { Order, OrderProductionLog } from "@/types/entities/order.types";

export interface CalendarEventItem {
  id: string;
  title: string;
  start: string | Date;
  end?: string | Date;
  allDay?: boolean;
  color?: string;
  extendedProps?: {
    type: "deadline" | "ordered" | "production";
    orderNumber: string;
    customerName?: string;
    status: string;
    totalAmount?: number;
    sablonTechnique?: string | null;
    stage?: string;
    order: Order;
  };
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: "var(--chart-4, #eab308)",
  CONFIRMED: "var(--chart-1, #2563eb)",
  DESIGN: "var(--chart-5, #ec4899)",
  IN_PRODUCTION: "var(--chart-2, #f97316)",
  QC: "var(--chart-3, #06b6d4)",
  READY: "var(--chart-2, #10b981)",
  DELIVERED: "var(--chart-1, #16a34a)",
  CANCELLED: "var(--destructive, #ef4444)",
};

export function mapOrdersToCalendarEvents(
  orders: Order[],
  filterType: string = "all",
  searchQuery: string = "",
  statusFilter: string = "all",
): CalendarEventItem[] {
  if (!orders || !Array.isArray(orders)) return [];

  const events: CalendarEventItem[] = [];
  const query = searchQuery.trim().toLowerCase();

  orders.forEach((order) => {
    // Filter by Status if specified
    if (statusFilter !== "all" && order.status !== statusFilter) {
      return;
    }

    const customerName = order.customer?.name ?? "Pelanggan";

    // Filter by Search Query (Order Number or Customer Name)
    if (query) {
      const matchOrder = order.orderNumber.toLowerCase().includes(query);
      const matchCust = customerName.toLowerCase().includes(query);
      if (!matchOrder && !matchCust) return;
    }

    const statusColor = STATUS_COLORS[order.status] ?? "var(--primary)";

    // 1. Event Deadline Pesanan
    if (order.deadline && (filterType === "all" || filterType === "deadline")) {
      events.push({
        id: `deadline-${order.id}`,
        // Hapus emoji di sini:
        title: `Deadline: ${order.orderNumber} (${customerName})`,
        start: new Date(order.deadline).toISOString(),
        allDay: true,
        color: statusColor,
        extendedProps: {
          type: "deadline",
          orderNumber: order.orderNumber,
          customerName,
          status: order.status,
          totalAmount: order.totalAmount,
          sablonTechnique: order.sablonTechnique,
          order,
        },
      });
    }

    // 2. Event Tanggal Order Masuk
    if (order.orderedAt && (filterType === "all" || filterType === "ordered")) {
      events.push({
        id: `ordered-${order.id}`,
        // Hapus emoji di sini:
        title: `Order Masuk: ${order.orderNumber}`,
        start: new Date(order.orderedAt).toISOString(),
        allDay: true,
        color: "var(--chart-1, #3b82f6)",
        extendedProps: {
          type: "ordered",
          orderNumber: order.orderNumber,
          customerName,
          status: order.status,
          totalAmount: order.totalAmount,
          sablonTechnique: order.sablonTechnique,
          order,
        },
      });
    }

    // 3. Event Production Logs (jika ada)
    if (
      order.productionLogs &&
      Array.isArray(order.productionLogs) &&
      (filterType === "all" || filterType === "production")
    ) {
      order.productionLogs.forEach((log: OrderProductionLog) => {
        if (log.startedAt) {
          events.push({
            id: `prod-${log.id}`,
            // Hapus emoji di sini:
            title: `[${log.stage}] ${order.orderNumber}`,
            start: new Date(log.startedAt).toISOString(),
            end: log.completedAt
              ? new Date(log.completedAt).toISOString()
              : undefined,
            allDay: false,
            color: "var(--chart-3, #06b6d4)",
            extendedProps: {
              type: "production",
              orderNumber: order.orderNumber,
              customerName,
              status: log.status,
              stage: log.stage,
              order,
            },
          });
        }
      });
    }
  });

  return events;
}
