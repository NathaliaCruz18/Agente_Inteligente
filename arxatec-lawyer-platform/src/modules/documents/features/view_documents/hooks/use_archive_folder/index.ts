import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { archiveFolder } from "../../services";
import { useDocumentsParams } from "../../../../hooks";

export const useArchiveFolder = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ folderId }: { folderId: string }) =>
      archiveFolder(workspaceId!, folderId),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const archiveFolderMutate = async (folderId: string) => {
    toast.promise(mutateAsync({ folderId }, { onSuccess }), {
      loading: "Archivando carpeta...",
      success: "Carpeta archivada correctamente",
      error: "Error al archivar la carpeta",
    });
  };

  return {
    archiveFolderMutate,
    archiveFolderAsync: mutateAsync,
    isPending,
    isError,
  };
};
