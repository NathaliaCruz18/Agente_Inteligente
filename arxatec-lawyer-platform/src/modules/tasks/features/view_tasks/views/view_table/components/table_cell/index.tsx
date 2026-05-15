import type { TaskResume } from "@/types";
import { format } from "date-fns";
import { Maximize2 } from "lucide-react";

interface TableCellProps {
  columnId: string;
  task: TaskResume;
  columnTitle: string;
}

export const TableCell = ({ columnId, task, columnTitle }: TableCellProps) => {
  const formatTaskDate = (value: string | null) => {
    if (!value) return "";
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    return format(new Date(year, month, day), "dd-MM-yyyy");
  };

  switch (columnId) {
    case "title":
      return (
        <div className="flex items-center gap-2 px-3 w-full group/name">
          <span className="text-sm truncate flex-1">{task.title}</span>
          <Maximize2 className="size-3 shrink-0 text-muted-foreground opacity-0 group-hover/name:opacity-100 transition-opacity" />
        </div>
      );

    case "status":
      return (
        <div className="px-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 py-0.5 text-xs uppercase font-semibold">
            {columnTitle}
          </span>
        </div>
      );

    case "due_date":
      return (
        <div className="px-3">
          <span className="text-sm text-muted-foreground">
            {formatTaskDate(task.due_date)}
          </span>
        </div>
      );

    case "start_date":
      return (
        <div className="px-3">
          <span className="text-sm text-muted-foreground">
            {formatTaskDate(task.start_date)}
          </span>
        </div>
      );

    case "description":
      return (
        <div className="px-3 overflow-hidden w-full">
          <p className="text-sm text-muted-foreground truncate">
            {task.description ?? ""}
          </p>
        </div>
      );

    default:
      return null;
  }
};
