import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTaskAttachment } from "../../../../services";

export function useRemoveFileMutation(
  workspaceId: string | undefined,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (fileId: string) => {
      await deleteTaskAttachment(workspaceId!, taskId, fileId);
    },
    onSuccess: () => {
      toast.success("Archivo de la tarea eliminado correctamente.");
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
    onError: () => toast.error("No se pudo eliminar el archivo."),
  });
}
