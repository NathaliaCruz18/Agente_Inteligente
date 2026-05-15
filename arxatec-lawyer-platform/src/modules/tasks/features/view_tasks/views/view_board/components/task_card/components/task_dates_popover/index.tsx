import { CalendarDays } from "lucide-react";
import type { TaskResume } from "@/types";
import { Button, Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format, formatDate } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/utilities";
import { DatePanel } from "arxatec-ui";
import { useTasksParams } from "@/modules/tasks/hooks";
import { updateTaskDetailed } from "@/modules/tasks/features/view_tasks/services";
import { parseTaskDate } from "@/modules/tasks/features/view_tasks/utils";
import { useEffect, useRef, useState } from "react";

interface Props {
  task: TaskResume;
  columnId: string;
}

export const TaskDatesPopover = ({ task, columnId }: Props) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const startDateRef = useRef<Date | undefined>(undefined);
  const dueDateRef = useRef<Date | undefined>(undefined);

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["columns"] });

  const { mutateAsync: mutateUpdateTaskAsync } = useMutation({
    mutationFn: ({
      id,
      start_date,
      due_date,
    }: {
      id: string;
      start_date: Date | undefined;
      due_date: Date | undefined;
    }) =>
      updateTaskDetailed(
        workspaceId!,
        { start_date, due_date, title: task.title, column_id: columnId },
        id
      ),
  });

  const handleUpdateDate = (newStart?: Date, newDue?: Date) => {
    startDateRef.current = newStart;
    dueDateRef.current = newDue;
    setStartDate(newStart);
    setDueDate(newDue);

    toast.promise(
      mutateUpdateTaskAsync(
        {
          id: task.id,
          start_date: (newStart
            ? format(newStart, "yyyy-MM-dd")
            : undefined) as unknown as Date | undefined,
          due_date: (newDue
            ? format(newDue, "yyyy-MM-dd")
            : undefined) as unknown as Date | undefined,
        },
        { onSuccess }
      ),
      {
        success: "Fecha actualizada.",
        error: "Error al actualizar la fecha.",
        loading: "Actualizando fecha...",
      }
    );
  };

  useEffect(() => {
    const parsedStart = parseTaskDate(task.start_date);
    const parsedDue = parseTaskDate(task.due_date);
    setStartDate(parsedStart);
    setDueDate(parsedDue);
    startDateRef.current = parsedStart;
    dueDateRef.current = parsedDue;
  }, [task.start_date, task.due_date]);

  const displayStart = parseTaskDate(task.start_date);
  const displayDue = parseTaskDate(task.due_date);
  const hasTaskDates = !!(displayStart || displayDue);
  const sameStartDueDay =
    displayStart &&
    displayDue &&
    displayStart.getFullYear() === displayDue.getFullYear() &&
    displayStart.getMonth() === displayDue.getMonth() &&
    displayStart.getDate() === displayDue.getDate();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className={cn(hasTaskDates ? "h-6 pl-1.5!" : "size-6 px-0!")}
          variant="outline"
        >
          <CalendarDays className="size-3 shrink-0" />
          {hasTaskDates ? (
            <p className="text-xs text-muted-foreground tabular-nums m-0 min-w-0 truncate leading-none">
              {sameStartDueDay
                ? formatDate(displayStart!, "dd/MM/yyyy")
                : [
                    displayStart && formatDate(displayStart, "dd/MM/yyyy"),
                    displayDue && formatDate(displayDue, "dd/MM/yyyy"),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
            </p>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0!" align="start">
        <DatePanel
          startDate={startDate}
          dueDate={dueDate}
          onStartDateChange={(date) =>
            handleUpdateDate(date, dueDateRef.current)
          }
          onDueDateChange={(date) =>
            handleUpdateDate(startDateRef.current, date)
          }
        />
      </PopoverContent>
    </Popover>
  );
};
