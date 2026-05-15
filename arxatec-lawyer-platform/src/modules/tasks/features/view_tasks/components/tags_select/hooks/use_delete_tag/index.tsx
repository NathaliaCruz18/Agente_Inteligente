import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteTaskTag, type TaskTag } from "../../../../services";

export interface UseDeleteTagParams {
  workspaceId: string | undefined;
  spaceId: string | undefined;
  onSuccess?: () => void;
}

export function useDeleteTag({
  workspaceId,
  spaceId,
  onSuccess,
}: UseDeleteTagParams) {
  const mutation = useMutation({
    mutationFn: (tagId: string) => {
      if (!workspaceId || !spaceId) {
        return Promise.reject(new Error("workspaceId o spaceId faltante"));
      }
      return deleteTaskTag(workspaceId, spaceId, tagId);
    },
    onSuccess: () => {
      onSuccess?.();
    },
  });

  const deleteTag = async (
    tag: TaskTag,
    options?: { onRemoved?: (tagId: string) => void }
  ) => {
    if (!workspaceId || !spaceId) return;
    const promise = mutation.mutateAsync(tag.id).then(() => {
      options?.onRemoved?.(tag.id);
    });
    toast.promise(promise, {
      loading: "Eliminando etiqueta…",
      success: "Etiqueta eliminada exitosamente.",
      error: "Error al eliminar la etiqueta.",
    });
    await promise;
  };

  return {
    deleteTag,
    isPending: mutation.isPending,
  };
}
