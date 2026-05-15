import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { TaskTag, TaskTagColor } from "@/types";
import { updateTaskTag } from "../../../../services";

export interface UseUpdateTagParams {
  workspaceId: string | undefined;
  spaceId: string | undefined;
  onSuccess?: () => void;
}

export function useUpdateTag({
  workspaceId,
  spaceId,
  onSuccess,
}: UseUpdateTagParams) {
  const mutation = useMutation({
    mutationFn: ({
      tagId,
      payload,
    }: {
      tagId: string;
      payload: { name?: string; color?: TaskTagColor };
    }) => {
      if (!workspaceId || !spaceId) {
        return Promise.reject(new Error("workspaceId o spaceId faltante"));
      }
      return updateTaskTag(workspaceId, spaceId, tagId, payload);
    },
    onSuccess: () => {
      onSuccess?.();
    },
  });

  const saveTagName = async (tag: TaskTag, name: string) => {
    const nextName = name.trim();
    if (!nextName || nextName === tag.name) return;
    if (!workspaceId || !spaceId) return;
    const promise = mutation.mutateAsync({
      tagId: tag.id,
      payload: { name: nextName },
    });
    toast.promise(promise, {
      loading: "Guardando nombre…",
      success: "Etiqueta actualizada exitosamente.",
      error: "Error al actualizar la etiqueta.",
    });
    await promise;
  };

  const renameTag = async (tag: TaskTag) => {
    const nextName = window
      .prompt("Nuevo nombre de la etiqueta", tag.name)
      ?.trim();
    if (nextName === undefined || !nextName || nextName === tag.name) return;
    await saveTagName(tag, nextName);
  };

  const changeColor = async (tag: TaskTag, color: TaskTagColor) => {
    if (tag.color === color) return;
    if (!workspaceId || !spaceId) return;
    const promise = mutation.mutateAsync({
      tagId: tag.id,
      payload: { color },
    });
    toast.promise(promise, {
      loading: "Actualizando color…",
      success: "Color actualizado exitosamente.",
      error: "Error al actualizar el color.",
    });
    await promise;
  };

  return {
    saveTagName,
    renameTag,
    changeColor,
    isPending: mutation.isPending,
  };
}
