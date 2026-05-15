import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteFolder } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useDeleteFolder = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ folderId }: { folderId: string }) =>
      deleteFolder(workspaceId!, folderId),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
  };

  const deleteFolderMutate = async (folderId: string) => {
    toast.promise(mutateAsync({ folderId }, { onSuccess }), {
      loading: "Eliminando carpeta...",
      success: "Carpeta eliminada correctamente",
      error: "Error al eliminar la carpeta",
    });
  };

  return {
    deleteFolderMutate,
    deleteFolderAsync: mutateAsync,
    isPending,
    isError,
  };
};
