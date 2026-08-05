import { KANBAN_COLUMN_IDS } from "./kanban-constants";
import type { BoardState, ColumnId, Task } from "./types";

function isColumnId(id: string): id is ColumnId {
  return KANBAN_COLUMN_IDS.includes(id as ColumnId);
}

export function findColumnId(
  board: BoardState,
  id: string,
): ColumnId | undefined {
  if (isColumnId(id)) return id;
  return KANBAN_COLUMN_IDS.find(
    (columnId) =>
      board[columnId] && board[columnId].some((task: Task) => task.id === id),
  );
}

export function findTask(board: BoardState, id: string): Task | undefined {
  for (const columnId of KANBAN_COLUMN_IDS) {
    const tasks = board[columnId];
    if (tasks) {
      const task = tasks.find((item: Task) => item.id === id);
      if (task) return task;
    }
  }
  return undefined;
}
