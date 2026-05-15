import type { TaskResume } from "@/types";
import type { TableColumnConfig } from "../../context";
import { GripVertical } from "lucide-react";
import { TableCell } from "..";

export const RowOverlay = ({
  task,
  tableColumns,
}: {
  task: TaskResume;
  tableColumns: TableColumnConfig[];
}) => (
  <div className="flex items-stretch border rounded-md bg-background shadow-xl ring-1 ring-black/5">
    <div className="w-[50px] shrink-0 flex items-center border-r">
      <div className="w-8 flex items-center justify-center">
        <GripVertical className="size-3 text-muted-foreground" />
      </div>
    </div>
    {tableColumns.map((col) => (
      <div
        key={col.id}
        style={{ width: col.width, minWidth: col.minWidth }}
        className="shrink-0 flex items-center border-r h-8"
      >
        <TableCell columnId={col.id} task={task} columnTitle={task.status} />
      </div>
    ))}
  </div>
);
