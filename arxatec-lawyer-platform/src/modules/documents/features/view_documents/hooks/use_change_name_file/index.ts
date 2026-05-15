import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { changeNameFile } from "../../services";
import { useDocumentsParams } from "../../../../hooks";

export const useChangeNameFile = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ fileId, newName }: { fileId: string; newName: string }) =>
      changeNameFile(workspaceId!, fileId, newName),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const changeNameFileMutate = async (fileId: string, newName: string) => {
    toast.promise(mutateAsync({ fileId, newName }, { onSuccess }), {
      loading: "Cambiando nombre del archivo...",
      success: "Nombre del archivo cambiado correctamente",
      error: "Error al cambiar el nombre del archivo",
    });
  };

  return {
    changeNameFileMutate,
    isPending,
    isError,
  };
};
