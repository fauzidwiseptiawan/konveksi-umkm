"use client";

import * as React from "react";
import {
  closestCorners,
  DndContext,
  type DragCancelEvent,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { toast } from "sonner";

import { useChangeOrderStatus } from "@/hooks/queries/use-order-queries";
import { ApiClientError } from "@/services/api-client";
import type { OrderStatus } from "@/types/entities/order.types";

import { KANBAN_COLUMNS } from "./kanban-constants";
import { KanbanColumn } from "./kanban-column";
import { TaskCard } from "./task-card";
import type { BoardState, ColumnId, Task } from "./types";
import { findColumnId, findTask } from "./utils";

interface KanbanProps {
  board: BoardState;
  setBoard: React.Dispatch<React.SetStateAction<BoardState>>;
}

export function Kanban({ board, setBoard }: KanbanProps) {
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);
  const [activeColumnId, setActiveColumnId] = React.useState<ColumnId | null>(
    null,
  );
  const boardBeforeDrag = React.useRef<BoardState>(board);

  const changeStatusMutation = useChangeOrderStatus();

  // Sync boardBeforeDrag when external board updates
  React.useEffect(() => {
    boardBeforeDrag.current = board;
  }, [board]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === "column") return;

    boardBeforeDrag.current = board;
    const task = findTask(board, String(event.active.id));
    setActiveTask(task ?? null);
    setActiveColumnId(findColumnId(board, String(event.active.id)) ?? null);
  }

  function handleDragCancel(_event: DragCancelEvent) {
    setBoard(boardBeforeDrag.current);
    setActiveTask(null);
    setActiveColumnId(null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    if (active.data.current?.type === "column") return;

    const activeId = String(active.id);
    const overId = String(over.id);

    setBoard((currentBoard) => {
      const activeColId = findColumnId(currentBoard, activeId);
      const overColId =
        findColumnId(currentBoard, overId) ??
        (overId in currentBoard ? (overId as ColumnId) : null);

      if (!activeColId || !overColId || activeColId === overColId) {
        return currentBoard;
      }

      const activeTasks = currentBoard[activeColId];
      const overTasks = currentBoard[overColId];
      const activeIndex = activeTasks.findIndex((t) => t.id === activeId);
      if (activeIndex === -1) return currentBoard;

      const [movedTask] = activeTasks.splice(activeIndex, 1);
      const updatedMovedTask = { ...movedTask, status: overColId };

      return {
        ...currentBoard,
        [activeColId]: activeTasks,
        [overColId]: [...overTasks, updatedMovedTask],
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over) {
      setActiveTask(null);
      setActiveColumnId(null);
      return;
    }

    const activeId = String(active.id);
    const initialColId = activeColumnId;
    const finalColId = findColumnId(board, activeId);

    if (initialColId && finalColId && initialColId !== finalColId) {
      const targetStatus = finalColId as OrderStatus;
      const movedTask = activeTask;

      changeStatusMutation.mutate(
        {
          id: activeId,
          input: { status: targetStatus },
        },
        {
          onSuccess: () => {
            toast.success(
              `Status pesanan ${movedTask?.orderNumber || ""} berhasil diubah ke ${targetStatus}.`,
            );
          },
          onError: (err) => {
            setBoard(boardBeforeDrag.current);
            if (err instanceof ApiClientError) {
              toast.error(err.message || "Gagal memperbarui status pesanan.");
            } else {
              toast.error("Terjadi kesalahan saat memperbarui status pesanan.");
            }
          },
        },
      );
    }

    setActiveTask(null);
    setActiveColumnId(null);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 min-h-150 scrollbar-thin">
        {KANBAN_COLUMNS.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={board[column.id] || []}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
