import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { changeNameFolder } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useChangeNameFolder = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({
      folderId,
      newName,
    }: {
      folderId: string;
      newName: string;
    }) => changeNameFolder(workspaceId!, folderId, newName),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const changeNameFolderMutate = async (folderId: string, newName: string) => {
    toast.promise(mutateAsync({ folderId, newName }, { onSuccess }), {
      loading: "Cambiando nombre de la carpeta...",
      success: "Nombre de la carpeta cambiado correctamente",
      error: "Error al cambiar el nombre de la carpeta",
    });
  };

  return {
    changeNameFolderMutate,
    isPending,
    isError,
  };
};
