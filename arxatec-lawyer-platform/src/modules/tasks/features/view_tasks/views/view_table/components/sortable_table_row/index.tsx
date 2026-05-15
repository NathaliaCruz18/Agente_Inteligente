import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Checkbox } from "arxatec-ui";
import type { TaskResume } from "@/types";
import { GripVertical } from "lucide-react";
import { cn } from "@/utilities";
import type { TableColumnConfig } from "../../context";
import { TableCell } from "..";

interface SortableTableRowProps {
  task: TaskResume;
  columnTitle: string;
  rowIndex: number;
  isSelected: boolean;
  onToggleSelect: (taskId: string) => void;
  onCellClick?: (taskId: string) => void;
  tableColumns: TableColumnConfig[];
}

export const SortableTableRow = ({
  task,
  columnTitle,
  rowIndex,
  isSelected,
  onToggleSelect,
  onCellClick,
  tableColumns,
}: SortableTableRowProps) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-stretch border-b hover:bg-muted/40 transition-colors group",
        isDragging && "opacity-40 z-50",
        isSelected && "bg-selector-background hover:bg-selector-background"
      )}
    >
      <div className="w-[50px] shrink-0 flex items-center border-r relative">
        <div
          className={cn(
            "absolute inset-0 flex items-center transition-opacity",
            isSelected
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
          )}
        >
          <div
            className="w-4 flex items-center justify-center cursor-grab active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-3 text-muted-foreground" />
          </div>
          <div className="w-5 flex items-center justify-center">
            <Checkbox
              className="size-[15px]"
              checked={isSelected}
              onCheckedChange={() => onToggleSelect(task.id)}
            />
          </div>
        </div>
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-opacity pointer-events-none ml-4",
            isSelected ? "opacity-0" : "opacity-100 group-hover:opacity-0"
          )}
        >
          <span className="text-xs text-muted-foreground tabular-nums">
            {rowIndex}
          </span>
        </div>
      </div>

      {tableColumns.map((col) => (
        <div
          key={col.id}
          role={onCellClick ? "button" : undefined}
          tabIndex={onCellClick ? 0 : undefined}
          style={{ width: col.width, minWidth: col.minWidth }}
          className={cn(
            "shrink-0 flex items-center border-r h-8",
            onCellClick && "cursor-pointer"
          )}
          onClick={onCellClick ? () => onCellClick(task.id) : undefined}
          onKeyDown={
            onCellClick
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onCellClick(task.id);
                  }
                }
              : undefined
          }
        >
          <TableCell columnId={col.id} task={task} columnTitle={columnTitle} />
        </div>
      ))}

      <div className="w-10 shrink-0 h-8" />
    </div>
  );
};
