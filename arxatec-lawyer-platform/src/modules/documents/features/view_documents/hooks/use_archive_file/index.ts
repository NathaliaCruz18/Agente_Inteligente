import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { archiveFile } from "../../services";
import { useDocumentsParams } from "../../../../hooks";

export const useArchiveFile = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({ fileId }: { fileId: string }) =>
      archiveFile(workspaceId!, fileId),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const archiveFileMutate = async (fileId: string) => {
    toast.promise(mutateAsync({ fileId }, { onSuccess }), {
      loading: "Archivando archivo...",
      success: "Archivo archivado correctamente",
      error: "Error al archivar el archivo",
    });
  };

  return {
    archiveFileMutate,
    archiveFileAsync: mutateAsync,
    isPending,
    isError,
  };
};
