import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getFileVersions, deleteFileVersion } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { toast } from "sonner";

export const useFileVersions = (fileId: string) => {
  const { workspaceId } = useDocumentsParams();
  const queryClient = useQueryClient();

  const {
    data: versions,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["file-versions", workspaceId, fileId],
    queryFn: () => getFileVersions(workspaceId!, fileId),
    enabled: !!workspaceId && !!fileId,
  });

  const deleteMutation = useMutation({
    mutationFn: (assetId: string) => deleteFileVersion(workspaceId!, assetId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["file-versions", workspaceId, fileId],
      });
      toast.success("Versión eliminada correctamente");
    },
    onError: () => {
      toast.error("Error al eliminar la versión");
    },
  });

  return {
    versions,
    isLoading,
    error,
    deleteVersion: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
  };
};
