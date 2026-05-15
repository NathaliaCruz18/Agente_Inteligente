import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { downloadFiles } from "../../services";
import type { FileType } from "@/types";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useDownloadFiles = () => {
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: (items: Array<{ id: string; type: FileType }>) =>
      downloadFiles(workspaceId!, items),
  });

  const downloadFilesMutate = async (
    items: Array<{ id: string; type: FileType }>
  ) => {
    toast.promise(mutateAsync(items), {
      loading: "Descargando archivos...",
      success: "Archivos descargados correctamente",
      error: "Error al descargar los archivos",
    });
  };

  return {
    downloadFilesMutate,
    isPending,
    isError,
  };
};
