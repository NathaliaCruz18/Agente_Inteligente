import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { restoreFolder } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useRestoreFolder = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ folderId }: { folderId: string }) =>
      restoreFolder(workspaceId!, folderId),
  });

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["documents"] });

  const restoreFolderMutate = async (folderId: string) => {
    toast.promise(mutateAsync({ folderId }, { onSuccess }), {
      loading: "Restaurando carpeta...",
      success: "Carpeta restaurada correctamente",
      error: "Error al restaurar la carpeta",
    });
  };

  return {
    restoreFolderMutate,
    restoreFolderAsync: mutateAsync,
    isPending,
    isError,
  };
};
