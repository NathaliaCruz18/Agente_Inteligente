import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteFile } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useDeleteFile = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ fileId }: { fileId: string }) =>
      deleteFile(workspaceId!, fileId),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const deleteFileMutate = async (fileId: string) => {
    toast.promise(mutateAsync({ fileId }, { onSuccess }), {
      loading: "Eliminando archivo...",
      success: "Archivo eliminado correctamente",
      error: "Error al eliminar el archivo",
    });
  };

  return {
    deleteFileMutate,
    deleteFileAsync: mutateAsync,
    isPending,
    isError,
  };
};
