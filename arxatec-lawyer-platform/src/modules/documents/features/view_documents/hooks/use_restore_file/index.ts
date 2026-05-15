import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { restoreFile } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useRestoreFile = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ fileId }: { fileId: string }) =>
      restoreFile(workspaceId!, fileId),
  });

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["documents"] });

  const restoreFileMutate = async (fileId: string) => {
    toast.promise(mutateAsync({ fileId }, { onSuccess }), {
      loading: "Restaurando archivo...",
      success: "Archivo restaurado correctamente",
      error: "Error al restaurar el archivo",
    });
  };

  return {
    restoreFileMutate,
    restoreFileAsync: mutateAsync,
    isPending,
    isError,
  };
};
