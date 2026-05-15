import { toast } from "sonner";
import { deleteEntity } from "../../services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCaseParams } from "@/modules/cases/hooks";

export const useRemoveEntity = () => {
  const queryClient = useQueryClient();
  const { workspaceId, caseId } = useCaseParams();
  const { mutateAsync: deleteEntityMutation, isPending } = useMutation({
    mutationFn: (entityId: string) =>
      deleteEntity(workspaceId!, caseId!, entityId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["entities", workspaceId, caseId],
      });
    },
    onError: (error) => {
      toast.error("Error al eliminar entidad.", {
        description: error.message,
      });
    },
  });

  const handleRemoveEntity = (entityId: string) => {
    toast.promise(deleteEntityMutation(entityId), {
      loading: "Eliminando entidad...",
      success: "Entidad eliminada correctamente.",
    });
  };

  return { handleRemoveEntity, isPending };
};
