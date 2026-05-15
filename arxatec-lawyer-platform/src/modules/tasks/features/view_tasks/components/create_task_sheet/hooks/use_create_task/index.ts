import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateTaskDetailed } from "../../../../services";
import type { CreateTaskType } from "../../../../types";

export interface UseCreateTaskParams {
  workspaceId: string | undefined;
  onSuccess?: () => void;
}

export interface CreateTaskParams {
  draftTaskId: string;
  data: CreateTaskType;
  tagIds: string[];
}

export function useCreateTask({ workspaceId, onSuccess }: UseCreateTaskParams) {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);

  const createTask = async ({
    draftTaskId,
    data,
    tagIds,
  }: CreateTaskParams) => {
    if (!workspaceId) return;

    setIsCreating(true);
    try {
      await updateTaskDetailed(
        workspaceId,
        {
          ...data,
          tag_ids: tagIds,
        },
        draftTaskId
      );

      await queryClient.invalidateQueries({ queryKey: ["task"] });
      await queryClient.invalidateQueries({ queryKey: ["columns"] });
      await queryClient.invalidateQueries({ queryKey: ["case-tasks"] });

      toast.success("Tarea creada exitosamente.");
      onSuccess?.();
    } catch (error) {
      console.error("error", error);
      toast.error("Sucedio un error al crear la tarea.");
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createTask,
    isPending: isCreating,
  };
}
