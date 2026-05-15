import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import type { UseFormReset } from "react-hook-form";
import { deleteTask, updateTaskDetailed } from "../../../../services";
import type { UpdateTaskFormValues, UpdateTaskType } from "../../../../types";
import { invalidateTaskRelatedQueries } from "../../../../utils";

const CLOSE_ANIMATION_MS = 250;

interface UseUpdateTaskSheetMutationsParams {
  workspaceId: string | undefined;
  taskId: string;
  parentId?: string;
  reset: UseFormReset<UpdateTaskFormValues>;
  setOpen: (open: boolean) => void;
}

export function useUpdateTaskSheetMutations({
  workspaceId,
  taskId,
  parentId,
  reset,
  setOpen,
}: UseUpdateTaskSheetMutationsParams) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: UpdateTaskType) =>
      updateTaskDetailed(workspaceId!, payload, taskId),
  });

  const handleFormSubmit = (payload: UpdateTaskType) => {
    const apiPayload = {
      ...payload,
      start_date: payload.start_date
        ? format(payload.start_date, "yyyy-MM-dd")
        : payload.start_date,
      due_date: payload.due_date
        ? format(payload.due_date, "yyyy-MM-dd")
        : payload.due_date,
    };
    mutate(apiPayload as UpdateTaskType, {
      onSuccess: () => {
        reset({});
        setOpen(false);
        toast.success("Tarea actualizada exitosamente");
        invalidateTaskRelatedQueries(queryClient, {
          invalidateDetailTaskIds: [taskId],
        });
      },
      onError: () => toast.error("Error al actualizar la tarea"),
    });
  };

  const { mutateAsync: mutateDeleteAsync, isPending: isDeleting } = useMutation(
    {
      mutationFn: () => deleteTask(workspaceId!, taskId),
    }
  );

  const handleDelete = () => {
    const capturedParentId = parentId;
    setOpen(false);

    setTimeout(() => {
      void toast.promise(
        mutateDeleteAsync(undefined, {
          onSuccess: () => {
            invalidateTaskRelatedQueries(queryClient, {
              removeDetailTaskIds: [taskId],
              ...(capturedParentId
                ? { invalidateDetailTaskIds: [capturedParentId] }
                : {}),
            });
          },
        }),
        {
          success: "Tarea eliminada.",
          error: "Error al eliminar la tarea.",
          loading: "Eliminando tarea...",
        }
      );
    }, CLOSE_ANIMATION_MS);
  };

  return {
    handleFormSubmit,
    isPending,
    handleDelete,
    isDeleting,
  };
}
