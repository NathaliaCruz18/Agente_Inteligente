import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createFolder } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const { mutateAsync, isPending, isError } = useMutation({
    mutationFn: ({
      name,
      module,
      parentId,
    }: {
      name: string;
      module: string;
      parentId?: string;
    }) => createFolder(workspaceId!, name, module, parentId),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const createFolderMutate = async (
    name: string,
    module: string,
    parentId?: string
  ) => {
    toast.promise(mutateAsync({ name, module, parentId }, { onSuccess }), {
      loading: "Creando directorio...",
      success: "Directorio creado correctamente",
      error: "Error al crear el directorio",
    });
  };

  return {
    createFolderMutate,
    isPending,
    isError,
  };
};
