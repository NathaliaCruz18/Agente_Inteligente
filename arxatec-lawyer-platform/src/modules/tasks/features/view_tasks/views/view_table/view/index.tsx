import { useState, useCallback, useMemo } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useColumnsData, useDndTasks } from "../../../hooks";
import { AsyncBoundary, Checkbox, ScrollArea, ScrollBar } from "arxatec-ui";
import { Plus } from "lucide-react";
import { UpdateTaskSheet } from "../../../components";
import {
  ErrorState,
  LoadingState,
  RowOverlay,
  SortableTableRow,
  ColumnsSheet,
} from "../components";
import { ViewTableProvider, useViewTableContext } from "../context";
import type { TableColumnConfig } from "../context";

const ViewTableInner = () => {
  const { columns, setColumns, isLoading, isError } = useColumnsData();
  const {
    sensors,
    activeTask,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  } = useDndTasks(setColumns);

  const { visibleColumns, handleResizeStart, setColumnsSheetOpen } =
    useViewTableContext();

  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const allTaskIds = useMemo(
    () => columns?.flatMap((col) => col.tasks.map((t) => t.id)) ?? [],
    [columns]
  );

  const isAllSelected =
    allTaskIds.length > 0 && allTaskIds.every((id) => selectedTasks.has(id));
  const isSomeSelected = allTaskIds.some((id) => selectedTasks.has(id));

  const toggleSelectAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(allTaskIds));
    }
  }, [isAllSelected, allTaskIds]);

  const toggleTask = useCallback((taskId: string) => {
    setSelectedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  const handleCellClick = useCallback((taskId: string) => {
    setSelectedTaskId(taskId);
    setSheetOpen(true);
  }, []);

  const rowIndices = useMemo(() => {
    const indices = new Map<string, number>();
    let idx = 0;
    columns?.forEach((col) => {
      col.tasks.forEach((task) => {
        idx++;
        indices.set(task.id, idx);
      });
    });
    return indices;
  }, [columns]);

  return (
    <ScrollArea className="flex-1">
      <ScrollBar orientation="horizontal" className="z-70" />
      <AsyncBoundary
        isLoading={isLoading}
        isError={isError}
        data={columns}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {() => (
          <>
            <DndContext
              sensors={sensors}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              <div className="min-w-max">
                <div className="flex items-stretch bg-accent sticky top-0 z-10 border-b">
                  <div className="w-[50px] shrink-0 flex items-center border-r h-8 bg-accent">
                    <div className="w-4" />
                    <div className="w-5 flex items-center justify-center">
                      <Checkbox
                        className="size-[15px]"
                        checked={
                          isAllSelected
                            ? true
                            : isSomeSelected
                            ? "indeterminate"
                            : false
                        }
                        onCheckedChange={toggleSelectAll}
                      />
                    </div>
                  </div>

                  {visibleColumns.map((col: TableColumnConfig, idx: number) => (
                    <div
                      key={col.id}
                      style={{ width: col.width, minWidth: col.minWidth }}
                      className="shrink-0 relative flex items-center px-3 border-r h-8 bg-accent"
                    >
                      <span className="text-xs font-medium text-muted-foreground select-none">
                        {col.label}
                      </span>

                      <div
                        className="absolute -right-[3px] top-0 h-full w-[6px] cursor-col-resize z-20 group/resize"
                        onMouseDown={(e) => handleResizeStart(idx, e)}
                      >
                        <div className="h-full w-[2px] mx-auto group-hover/resize:bg-primary/40 group-active/resize:bg-primary transition-colors" />
                      </div>
                    </div>
                  ))}

                  <div className="w-10 shrink-0 flex items-center justify-center h-8 bg-accent">
                    <button
                      className="p-1 hover:bg-muted rounded transition-colors"
                      onClick={() => setColumnsSheetOpen(true)}
                    >
                      <Plus className="size-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </div>

                {columns?.map((column) => (
                  <SortableContext
                    key={column.id}
                    items={column.tasks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {column.tasks.map((task) => (
                      <SortableTableRow
                        key={task.id}
                        task={task}
                        columnTitle={column.title}
                        rowIndex={rowIndices.get(task.id) ?? 0}
                        isSelected={selectedTasks.has(task.id)}
                        onToggleSelect={toggleTask}
                        onCellClick={handleCellClick}
                        tableColumns={visibleColumns}
                      />
                    ))}
                  </SortableContext>
                ))}
              </div>

              <DragOverlay>
                {activeTask && (
                  <RowOverlay task={activeTask} tableColumns={visibleColumns} />
                )}
              </DragOverlay>
            </DndContext>

            <UpdateTaskSheet
              open={sheetOpen}
              setOpen={setSheetOpen}
              taskId={selectedTaskId ?? ""}
            />

            <ColumnsSheet />
          </>
        )}
      </AsyncBoundary>
    </ScrollArea>
  );
};

export const ViewTable = () => (
  <ViewTableProvider>
    <ViewTableInner />
  </ViewTableProvider>
);
