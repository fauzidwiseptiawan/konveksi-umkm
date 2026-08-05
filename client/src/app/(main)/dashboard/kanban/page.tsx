"use client";

import { useEffect, useMemo, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/hooks/queries/use-order-queries";

import { Kanban } from "./_components/kanban";
import { ordersToBoardState } from "./_components/kanban-adapter";
import { KanbanHeader } from "./_components/kanban-header";
import type { BoardState } from "./_components/types";

export default function KanbanPage() {
  const [search, setSearch] = useState("");

  const { data: ordersData, isLoading, isFetching, refetch } = useOrders();

  // Parsing orders data
  const rawOrders = ordersData as unknown as {
    data?: any[];
  };
  const orders = useMemo(() => {
    if (Array.isArray(rawOrders?.data)) return rawOrders.data;
    if (Array.isArray(ordersData)) return ordersData;
    return [];
  }, [ordersData, rawOrders]);

  // Filter orders by search keyword
  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders;
    const query = search.toLowerCase().trim();
    return orders.filter(
      (o) =>
        o.orderNumber?.toLowerCase().includes(query) ||
        o.customer?.name?.toLowerCase().includes(query) ||
        o.sablonTechnique?.toLowerCase().includes(query),
    );
  }, [orders, search]);

  // Convert to BoardState
  const [board, setBoard] = useState<BoardState>(() =>
    ordersToBoardState(filteredOrders),
  );

  // Sync board state when filteredOrders change
  useEffect(() => {
    setBoard(ordersToBoardState(filteredOrders));
  }, [filteredOrders]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Controls */}
      <KanbanHeader
        search={search}
        onSearchChange={setSearch}
        onRefresh={refetch}
        isFetching={isFetching}
      />

      {/* Main Board View */}
      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl border border-border/40 bg-muted/30 p-3"
            >
              <Skeleton className="h-6 w-32 rounded-md" />
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <Kanban board={board} setBoard={setBoard} />
      )}
    </div>
  );
}
