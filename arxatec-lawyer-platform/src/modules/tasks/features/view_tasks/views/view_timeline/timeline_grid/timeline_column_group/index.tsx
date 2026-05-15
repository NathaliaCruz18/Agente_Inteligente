import { ChevronDown, ChevronRight } from "lucide-react";
import type { Column } from "@/types";
import { SIDEBAR_WIDTH } from "../constants";
import { TimelineTaskRow } from "../timeline_task_row";

interface TimelineColumnGroupProps {
  column: Column;
  isCollapsed: boolean;
  onToggle: () => void;
  months: Date[];
  monthWidth: number;
  todayPosition: number;
  getTaskStyles: (
    start: string | null,
    due: string | null,
  ) => { show: boolean; left: number; width: number };
  onTaskClick: (taskId: string) => void;
}

export const TimelineColumnGroup = ({
  column,
  isCollapsed,
  onToggle,
  months,
  monthWidth,
  todayPosition,
  getTaskStyles,
  onTaskClick,
}: TimelineColumnGroupProps) => {
  return (
    <div className="flex flex-col border-b">
      {/* Column Header */}
      <div className="flex">
        <div
          className="sticky left-0 bg-background z-30 border-r shrink-0 flex items-center px-2 py-2 cursor-pointer hover:bg-accent/50 group border-b"
          data-sidebar
          style={{ width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH }}
          onClick={onToggle}
        >
          <button className="mr-2 text-muted-foreground group-hover:text-foreground">
            {isCollapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </button>
          <span className="text-[11px] font-bold flex items-center gap-2 uppercase text-muted-foreground tracking-widest">
            {column.title}{" "}
            <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full">
              {column.tasks.length}
            </span>
          </span>
        </div>
        {/* Empty tracks row */}
        <div className="flex bg-accent/5">
          {months.map((month) => (
            <div
              key={month.toISOString()}
              className="border-r shrink-0 h-9"
              style={{ width: monthWidth }}
            />
          ))}
        </div>
      </div>

      {/* Task Rows */}
      {!isCollapsed &&
        column.tasks.map((task) => (
          <TimelineTaskRow
            key={task.id}
            task={task}
            months={months}
            monthWidth={monthWidth}
            todayPosition={todayPosition}
            taskStyles={getTaskStyles(task.start_date, task.due_date)}
            onTaskClick={onTaskClick}
          />
        ))}
    </div>
  );
};
