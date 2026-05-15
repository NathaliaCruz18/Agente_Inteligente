import { useMemo } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  useColumnsData,
  useDndTasks,
  useHorizontalDragScroll,
} from "../../../hooks";
import { AsyncBoundary, ScrollArea, ScrollBar } from "arxatec-ui";
import {
  AddColumn,
  Column,
  EmptyState,
  ErrorState,
  LoadingState,
  TaskCard,
} from "../components";

export const ViewBoard = () => {
  const { viewportRef, onScrollDragStart } = useHorizontalDragScroll();
  const { columns, setColumns, isLoading, isError } = useColumnsData();
  const {
    sensors,
    activeTask,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  } = useDndTasks(setColumns);

  const activeTaskColumnId = useMemo(() => {
    if (!activeTask) return "";
    return (
      columns?.find((col) => col.tasks.some((t) => t.id === activeTask.id))
        ?.id ?? ""
    );
  }, [activeTask, columns]);

  return (
    <ScrollArea viewportRef={viewportRef}>
      <ScrollBar orientation="horizontal" className="z-70" />
      <AsyncBoundary
        isLoading={isLoading}
        isError={isError}
        data={columns}
        EmptyComponent={<EmptyState />}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {() => (
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div
              className="flex gap-2 p-4 h-screen overflow-y-auto overflow-x-auto cursor-grab active:cursor-grabbing "
              onMouseDown={onScrollDragStart}
            >
              <SortableContext
                items={columns?.map((col) => col.id) ?? []}
                strategy={horizontalListSortingStrategy}
              >
                {columns?.map((column) => (
                  <Column key={column.id} column={column} />
                ))}
              </SortableContext>

              <AddColumn />
            </div>

            <DragOverlay>
              {activeTask && (
                <TaskCard
                  task={activeTask}
                  isOverlay
                  columnId={activeTaskColumnId}
                />
              )}
            </DragOverlay>
          </DndContext>
        )}
      </AsyncBoundary>
    </ScrollArea>
  );
};
