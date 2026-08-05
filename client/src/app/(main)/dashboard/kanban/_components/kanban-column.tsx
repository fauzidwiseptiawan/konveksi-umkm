"use client";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { cn } from "@/lib/utils";

import { SortableTaskCard } from "./sortable-task-card";
import type { Column, Task } from "./types";

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
}

export function KanbanColumn({ column, tasks }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useSortable({
    id: column.id,
    data: { type: "column", columnId: column.id },
  });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex w-72 shrink-0 min-h-125 flex-col rounded-2xl border border-border/50 bg-muted/40 p-3 transition-colors",
        isOver && "bg-muted/80 border-primary/40",
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 px-1">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm text-foreground tracking-tight">
            {column.title}
          </h2>
          <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
            {tasks.length}
          </span>
        </div>
        {column.description && (
          <span className="text-[10px] text-muted-foreground truncate max-w-28">
            {column.description}
          </span>
        )}
      </div>

      {/* Sortable Tasks */}
      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
          {tasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} columnId={column.id} />
          ))}
          {tasks.length === 0 && (
            <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/50 p-4 text-center">
              <span className="text-muted-foreground/60 text-xs">Kosong</span>
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}
