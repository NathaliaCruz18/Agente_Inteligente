import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadTaskAttachment } from "../../../../services";

export function useUploadFileMutation(
  workspaceId: string | undefined,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      await uploadTaskAttachment(workspaceId!, taskId, file);
    },
    onSuccess: () => {
      toast.success("Archivo adjuntado.");
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
    onError: () => toast.error("No se pudo adjuntar el archivo."),
  });
}
