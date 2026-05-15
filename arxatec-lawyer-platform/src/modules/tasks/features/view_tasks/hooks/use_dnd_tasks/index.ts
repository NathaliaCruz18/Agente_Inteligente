import { useCallback, useRef, useState } from "react";
import {
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import type { Column as ColumnType, TaskResume } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moveTask, updateColumn } from "../../services";
import { toast } from "sonner";
import { useTasksParams } from "@/modules/tasks/hooks";

interface PendingMove {
  taskId: string;
  columnId: string;
  position: number;
}

export function useDndTasks(
  setColumns: React.Dispatch<React.SetStateAction<ColumnType[]>>
) {
  const [activeTask, setActiveTask] = useState<TaskResume | null>(null);
  const pendingMoveRef = useRef<PendingMove | null>(null);
  const queryClient = useQueryClient();
  const { workspaceId } = useTasksParams();

  const { mutateAsync: mutateAsyncMoveTask } = useMutation({
    mutationFn: ({ taskId, columnId, position }: PendingMove) =>
      moveTask(workspaceId!, taskId, columnId, position),
  });

  const { mutateAsync: mutateAsyncUpdateColumn } = useMutation({
    mutationFn: ({
      columnId,
      title,
      position,
    }: {
      columnId: string;
      title: string;
      position: number;
    }) => updateColumn(workspaceId!, columnId, title, position),
  });

  const invalidateColumns = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["columns"] });
  }, [queryClient]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    pendingMoveRef.current = null;
    if (event.active.data.current?.type === "task") {
      setActiveTask(event.active.data.current.task);
    }
  }, []);

  // Only cross-column moves happen here.
  // Same-column visual reordering is handled by SortableContext transforms;
  // the actual data reorder is deferred to handleDragEnd.
  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      if (active.data.current?.type !== "task") return;

      setColumns((prev) => {
        const sourceColIdx = prev.findIndex((col) =>
          col.tasks.some((t) => t.id === active.id)
        );
        if (sourceColIdx === -1) return prev;

        let targetColIdx: number;
        if (over.data.current?.type === "task") {
          targetColIdx = prev.findIndex((col) =>
            col.tasks.some((t) => t.id === over.id)
          );
        } else if (over.data.current?.type === "column") {
          targetColIdx = prev.findIndex((col) => col.id === over.id);
        } else {
          return prev;
        }

        if (targetColIdx === -1 || sourceColIdx === targetColIdx) return prev;

        const sourceCol = prev[sourceColIdx];
        const targetCol = prev[targetColIdx];
        const activeIdx = sourceCol.tasks.findIndex(
          (t) => t.id === active.id
        );
        const taskToMove = sourceCol.tasks[activeIdx];

        const newSourceTasks = sourceCol.tasks.filter(
          (t) => t.id !== active.id
        );

        const insertIdx =
          over.data.current?.type === "task"
            ? targetCol.tasks.findIndex((t) => t.id === over.id)
            : targetCol.tasks.length;

        const newTargetTasks = [...targetCol.tasks];
        newTargetTasks.splice(insertIdx, 0, taskToMove);

        const updated = [...prev];
        updated[sourceColIdx] = { ...sourceCol, tasks: newSourceTasks };
        updated[targetColIdx] = { ...targetCol, tasks: newTargetTasks };

        pendingMoveRef.current = {
          taskId: taskToMove.id,
          columnId: targetCol.id,
          position: insertIdx,
        };

        return updated;
      });
    },
    [setColumns]
  );

  const persistMove = useCallback(
    (move: PendingMove) => {
      toast.promise(
        mutateAsyncMoveTask(move, { onSuccess: invalidateColumns }),
        {
          success: "Tarea movida exitosamente.",
          error: "Error al mover la tarea.",
          loading: "Moviendo tarea...",
        }
      );
    },
    [mutateAsyncMoveTask, invalidateColumns]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const isActiveATask = active.data.current?.type === "task";

      if (isActiveATask) {
        if (
          over &&
          active.id !== over.id &&
          over.data.current?.type === "task"
        ) {
          setColumns((prev) => {
            const colIdx = prev.findIndex((col) =>
              col.tasks.some((t) => t.id === active.id)
            );
            if (colIdx === -1) return prev;

            const col = prev[colIdx];
            const activeIdx = col.tasks.findIndex(
              (t) => t.id === active.id
            );
            const overIdx = col.tasks.findIndex((t) => t.id === over.id);

            if (activeIdx === -1 || overIdx === -1 || activeIdx === overIdx)
              return prev;

            const reordered = arrayMove(col.tasks, activeIdx, overIdx);
            const updated = [...prev];
            updated[colIdx] = { ...col, tasks: reordered };

            pendingMoveRef.current = {
              taskId: active.id as string,
              columnId: col.id,
              position: overIdx,
            };

            return updated;
          });
        }

        if (pendingMoveRef.current) {
          persistMove(pendingMoveRef.current);
          pendingMoveRef.current = null;
        }
      }

      if (
        !isActiveATask &&
        over &&
        active.id !== over.id &&
        active.data.current?.type === "column" &&
        over.data.current?.type === "column"
      ) {
        setColumns((prev) => {
          const sourceIndex = prev.findIndex((col) => col.id === active.id);
          const targetIndex = prev.findIndex((col) => col.id === over.id);
          if (sourceIndex === -1 || targetIndex === -1) return prev;

          toast.promise(
            mutateAsyncUpdateColumn(
              {
                columnId: prev[sourceIndex].id,
                title: prev[sourceIndex].title,
                position: targetIndex,
              },
              { onSuccess: invalidateColumns }
            ),
            {
              success: "Columna movida exitosamente.",
              error: "Error al mover la columna.",
              loading: "Moviendo columna...",
            }
          );
          return arrayMove(prev, sourceIndex, targetIndex);
        });
      }

      setActiveTask(null);
    },
    [setColumns, persistMove, mutateAsyncUpdateColumn, invalidateColumns]
  );

  return {
    sensors,
    activeTask,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  };
}
