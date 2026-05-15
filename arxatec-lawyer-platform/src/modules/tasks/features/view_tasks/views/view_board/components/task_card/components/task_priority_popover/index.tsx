import { Flag } from "lucide-react";
import {
  PRIORITY_COLOR_OPTIONS,
  type TaskPriority,
  type TaskResume,
} from "@/types";
import { Badge, Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cn } from "@/utilities";
import { useTasksParams } from "@/modules/tasks/hooks";
import { updateTaskDetailed } from "@/modules/tasks/features/view_tasks/services";

interface Props {
  task: TaskResume;
  columnId: string;
}

export const TaskPriorityPopover = ({ task, columnId }: Props) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["columns"] });

  const { mutateAsync: mutateUpdatePriorityAsync } = useMutation({
    mutationFn: ({ id, priority }: { id: string; priority: TaskPriority }) =>
      updateTaskDetailed(
        workspaceId!,
        { title: task.title, column_id: columnId, priority },
        id
      ),
  });

  const handleUpdatePriority = (priority: TaskPriority) => {
    toast.promise(
      mutateUpdatePriorityAsync({ id: task.id, priority }, { onSuccess }),
      {
        success: "Prioridad actualizada.",
        error: "Error al actualizar la prioridad.",
        loading: "Actualizando prioridad...",
      }
    );
  };

  const activeOpt = task.priority
    ? PRIORITY_COLOR_OPTIONS.find((o) => o.value === task.priority)
    : undefined;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-input shadow-xs transition-[color,box-shadow]",
            "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "disabled:pointer-events-none disabled:opacity-50",
            activeOpt
              ? cn(activeOpt.background, activeOpt.foreground)
              : "bg-background hover:bg-accent  dark:bg-input/30 dark:hover:bg-input/50"
          )}
        >
          <Flag
            className={cn("size-3", activeOpt?.foreground ?? "text-foreground")}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-fit min-w-44 p-1" align="start">
        <div className="flex flex-col gap-1">
          {PRIORITY_COLOR_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={cn(
                "w-full rounded-md p-0.5 text-left outline-none",
                "hover:bg-accent/80 focus-visible:bg-accent/80"
              )}
              onClick={() => handleUpdatePriority(opt.value)}
            >
              <Badge
                className={cn(
                  "flex w-full! items-center gap-1",
                  opt.background,
                  opt.foreground
                )}
              >
                <Flag className={cn("size-4", opt.foreground)} />
                <span>{opt.label}</span>
              </Badge>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
