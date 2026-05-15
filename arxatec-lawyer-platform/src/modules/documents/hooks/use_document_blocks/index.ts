import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDocumentBlocks,
  saveDocumentBlocks,
} from "../../features/view_documents/services";
import type { DocumentSchema } from "@/types/documents";
import { toast } from "sonner";

export const useDocumentBlocks = (workspaceId: string, fileId: string) => {
  const queryClient = useQueryClient();

  const {
    data: documentBlock,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["document-blocks", workspaceId, fileId],
    queryFn: () => getDocumentBlocks(workspaceId, fileId),
    enabled: !!workspaceId && !!fileId,
  });

  const {
    mutate: saveDocument,
    mutateAsync: saveDocumentAsync,
    isPending: isSaving,
  } = useMutation({
    mutationFn: ({
      schema,
      customFileId,
    }: {
      schema: DocumentSchema;
      customFileId?: string;
    }) => saveDocumentBlocks(workspaceId, customFileId || fileId, schema),
    onSuccess: (_, variables) => {
      const finalFileId = variables.customFileId || fileId;
      queryClient.invalidateQueries({
        queryKey: ["document-blocks", workspaceId, finalFileId],
      });
      toast.success("Documento guardado correctamente");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Error al guardar el documento");
    },
  });

  return {
    documentBlock,
    isLoading,
    error,
    saveDocument,
    saveDocumentAsync,
    isSaving,
  };
};
