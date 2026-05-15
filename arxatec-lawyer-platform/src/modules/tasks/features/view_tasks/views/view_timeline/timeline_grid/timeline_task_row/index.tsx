import { format, differenceInDays } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import { SIDEBAR_WIDTH, TITLE_COLUMN_WIDTH } from "../constants";
import type { TaskResume } from "@/types";

interface TimelineTaskRowProps {
  task: TaskResume;
  months: Date[];
  monthWidth: number;
  todayPosition: number;
  taskStyles: { show: boolean; left: number; width: number };
  onTaskClick: (taskId: string) => void;
}

export const TimelineTaskRow = ({
  task,
  months,
  monthWidth,
  todayPosition,
  taskStyles,
  onTaskClick,
}: TimelineTaskRowProps) => {
  const taskStart = task.start_date ? new Date(task.start_date) : null;
  const taskDue = task.due_date ? new Date(task.due_date) : null;
  const duration =
    taskStart && taskDue ? differenceInDays(taskDue, taskStart) + 1 : 1;

  return (
    <div className="flex group/row h-10 border-b">
      {/* Task Sidebar */}
      <div
        className="sticky left-0 bg-background z-30 border-r shrink-0 flex items-stretch group-hover/row:bg-accent/30 cursor-pointer border-b"
        data-sidebar
        style={{ width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH }}
        onClick={() => onTaskClick(task.id)}
      >
        <div
          className="flex items-center px-4 overflow-hidden"
          style={{ width: TITLE_COLUMN_WIDTH, minWidth: TITLE_COLUMN_WIDTH }}
        >
          <span className="text-[13px] font-medium truncate" title={task.title}>
            {task.title}
          </span>
        </div>
        <div className="flex-1 flex items-center px-2 gap-2">
          <span className="text-[12px] text-muted-foreground opacity-60">
            {taskDue ? (
              format(taskDue, "MMM d", { locale: es })
            ) : (
              <CalendarOff
                size={14}
                className="text-muted-foreground opacity-60"
              />
            )}
          </span>
        </div>
      </div>

      {/* Timeline Tracks */}
      <div className="flex relative items-center group-hover/row:bg-accent/10">
        {/* Grid Lines */}
        {months.map((month) => (
          <div
            key={month.toISOString()}
            className="border-r h-full shrink-0 border-border/40"
            style={{ width: monthWidth }}
          />
        ))}

        {/* Today Indicator */}
        <div
          className="absolute top-0 bottom-0 w-px bg-primary/20 pointer-events-none z-0"
          style={{ left: todayPosition }}
        />

        {/* Task Block */}
        {taskStyles.show && (
          <Tooltip delayDuration={150}>
            <TooltipTrigger asChild>
              <div
                className="absolute h-6 flex items-center gap-2 group/task z-10"
                style={{
                  left: taskStyles.left,
                  width: "auto",
                  top: "8px",
                }}
              >
                <div
                  className="h-5 rounded-md bg-primary/80 border border-primary/20 shrink-0 shadow-sm cursor-pointer hover:brightness-110 transition-all"
                  style={{ width: taskStyles.width }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTaskClick(task.id);
                  }}
                />
                <div className="flex items-center gap-1.5 whitespace-nowrap overflow-visible">
                  <div className="size-5 rounded-full bg-accent border flex items-center justify-center shrink-0">
                    <span className="text-[8px] font-bold opacity-40">?</span>
                  </div>
                  <span
                    className="text-[11px] font-medium text-foreground hover:text-primary transition-colors cursor-pointer"
                    onClick={() => onTaskClick(task.id)}
                  >
                    {task.title}
                  </span>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent
              className="bg-popover text-popover-foreground border shadow-lg px-3 py-1.5 rounded-lg text-xs font-medium"
              side="top"
              align="start"
            >
              {taskStart && format(taskStart, "MMM d", { locale: es })}.{" - "}
              {taskDue && format(taskDue, "MMM d", { locale: es })}.
              {duration > 1 && (
                <span className="text-muted-foreground ml-1">
                  ({duration}d)
                </span>
              )}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
};
