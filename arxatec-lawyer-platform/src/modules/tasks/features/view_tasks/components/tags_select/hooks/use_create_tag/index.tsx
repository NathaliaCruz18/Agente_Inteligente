import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { TaskTagColor } from "@/types";
import { createTaskTag } from "../../../../services";

export interface UseCreateTagParams {
  workspaceId: string | undefined;
  spaceId: string | undefined;
  onSuccess?: () => void;
}

export function useCreateTag({
  workspaceId,
  spaceId,
  onSuccess,
}: UseCreateTagParams) {
  const mutation = useMutation({
    mutationFn: (payload: { name: string; color?: TaskTagColor }) => {
      if (!workspaceId || !spaceId) {
        return Promise.reject(new Error("workspaceId o spaceId faltante"));
      }
      return createTaskTag(workspaceId, spaceId, payload);
    },
    onSuccess: () => {
      onSuccess?.();
    },
  });

  const createTag = async (payload: { name: string; color?: TaskTagColor }) => {
    if (!workspaceId || !spaceId) return false;
    const promise = mutation.mutateAsync(payload);
    toast.promise(promise, {
      loading: "Creando etiqueta…",
      success: "Etiqueta creada exitosamente.",
      error: "Error al crear la etiqueta.",
    });
    try {
      await promise;
      return true;
    } catch {
      return false;
    }
  };

  return {
    createTag,
    isPending: mutation.isPending,
  };
}
