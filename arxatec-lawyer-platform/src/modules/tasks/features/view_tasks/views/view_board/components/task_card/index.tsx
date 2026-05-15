import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Ellipsis, PenBox, Pencil, Trash2 } from "lucide-react";
import type { TaskResume } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Textarea,
} from "arxatec-ui";
import { memo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTask, updateTitleTask } from "../../../../services";
import { toast } from "sonner";
import { cn } from "@/utilities";
import { useTasksParams } from "@/modules/tasks/hooks";
import { UpdateTaskSheet } from "../../../../components";
import {
  TaskAssignPopover,
  TaskDatesPopover,
  TaskDescriptionPopover,
  TaskPriorityPopover,
  TaskTagsPopover,
} from "./components";

interface Props {
  task: TaskResume;
  isOverlay?: boolean;
  columnId: string;
}

export const TaskCard = memo<Props>(
  ({ task, isOverlay = false, columnId }) => {
    const [openOptions, setOpenOptions] = useState(false);
    const [openSheetUpdate, setOpenSheetUpdate] = useState(false);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState(task.title);
    const { workspaceId } = useTasksParams();
    const queryClient = useQueryClient();

    const onSuccess = () =>
      queryClient.invalidateQueries({ queryKey: ["columns"] });

    const { mutateAsync: mutateDeleteAsync } = useMutation({
      mutationFn: (id: string) => deleteTask(workspaceId!, id),
    });

    const { mutateAsync: mutateUpdateAsync } = useMutation({
      mutationFn: ({ id, title }: { id: string; title: string }) =>
        updateTitleTask(workspaceId!, id, title),
    });

    const {
      attributes,
      listeners,
      setNodeRef,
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
      opacity: isDragging ? 0.5 : 1,
    };

    const handleDelete = (id: string) => {
      toast.promise(mutateDeleteAsync(id, { onSuccess }), {
        success: "Tarea eliminada.",
        error: "Error al eliminar la tarea.",
        loading: "Eliminando tarea...",
      });
    };

    const handleUpdateTitle = () => {
      if (editedTitle.trim() && editedTitle !== task.title) {
        toast.promise(
          mutateUpdateAsync(
            { id: task.id, title: editedTitle.trim() },
            { onSuccess }
          ),
          {
            success: "Título de tarea actualizado.",
            error: "Error al actualizar el título de la tarea.",
            loading: "Actualizando título...",
          }
        );
      }
      setIsEditingTitle(false);
    };

    const startEditing = () => {
      setEditedTitle(task.title);
      setIsEditingTitle(true);
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "relative group bg-accent rounded-md transition overflow-hidden",
          isOverlay && "rotate-5 cursor-grabbing"
        )}
      >
        {isEditingTitle ? (
          <Textarea
            value={editedTitle}
            className="h-7 text-sm"
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleUpdateTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleUpdateTitle();
              if (e.key === "Escape") setIsEditingTitle(false);
            }}
            autoFocus
          />
        ) : (
          <div
            onClick={() => setOpenSheetUpdate(true)}
            className="cursor-pointer active:cursor-grabbing p-2"
            {...attributes}
            {...listeners}
          >
            <p className="text-sm w-full overflow-hidden flex line-clamp-6 whitespace-pre-wrap break-all">
              {task.title}
            </p>
            <div
              className="mt-1 flex items-start justify-start flex-wrap  gap-0.5"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <TaskDescriptionPopover description={task.description} />
              <TaskTagsPopover task={task} columnId={columnId} />
              <TaskDatesPopover task={task} columnId={columnId} />
              <TaskAssignPopover task={task} columnId={columnId} />
              <TaskPriorityPopover task={task} columnId={columnId} />
            </div>
          </div>
        )}

        <div
          className={cn(
            "absolute px-1 top-2 h-fit right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-card rounded-md flex items-center",
            openOptions && "opacity-100!"
          )}
        >
          <button className="text-foreground p-1" onClick={startEditing}>
            <Pencil className="size-3" />
          </button>
          <DropdownMenu open={openOptions} onOpenChange={setOpenOptions}>
            <DropdownMenuTrigger asChild>
              <button
                className="text-foreground p-1"
                onClick={() => setOpenOptions(true)}
              >
                <Ellipsis className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setOpenSheetUpdate(true)}>
                <PenBox />
                Actualizar tarea
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => handleDelete(task.id)}
              >
                <Trash2 />
                Eliminar tarea
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <UpdateTaskSheet
          open={openSheetUpdate}
          setOpen={setOpenSheetUpdate}
          taskId={task.id}
        />
      </div>
    );
  },
  (prev, next) =>
    prev.task.id === next.task.id &&
    prev.task.title === next.task.title &&
    prev.task.description === next.task.description &&
    prev.task.due_date === next.task.due_date &&
    prev.task.start_date === next.task.start_date &&
    prev.task.assigned_to?.id === next.task.assigned_to?.id &&
    prev.task.assigned_to?.profile_image ===
      next.task.assigned_to?.profile_image &&
    prev.task.priority === next.task.priority &&
    (prev.task.tags?.map((t) => t.id).join(",") ?? "") ===
      (next.task.tags?.map((t) => t.id).join(",") ?? "") &&
    prev.columnId === next.columnId &&
    prev.isOverlay === next.isOverlay
);
