import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Checkbox } from "arxatec-ui";
import { GripVertical } from "lucide-react";
import { cn } from "@/utilities";
import {
  useViewTableContext,
  type TableColumnConfig,
} from "../../../../context";

export const SortableColumnItem = ({
  column,
}: {
  column: TableColumnConfig;
}) => {
  const { toggleColumnVisibility } = useViewTableContext();

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-1.5 px-2 py-1.5 rounded-md border hover:bg-muted/50 transition-colors bg-accent/50",
        isDragging && "opacity-50 z-50"
      )}
    >
      <div
        className="cursor-grab active:cursor-grabbing text-muted-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3" />
      </div>
      <Checkbox
        checked={column.visible}
        onCheckedChange={() => toggleColumnVisibility(column.id)}
      />
      <span className="text-sm flex-1">{column.label}</span>
    </div>
  );
};
