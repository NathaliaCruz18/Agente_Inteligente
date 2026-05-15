import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { UpdateEntitySchemaType } from "../../types";
import { updateEntity } from "../../services";
import { useCaseParams } from "@/modules/cases/hooks";

export const useUpdateEntity = (entityId: string) => {
  const { workspaceId, caseId } = useCaseParams();
  const {
    mutate: updateEntityMutation,
    isPending,
    isSuccess,
    reset,
  } = useMutation({
    mutationFn: (data: UpdateEntitySchemaType) =>
      updateEntity(workspaceId!, caseId!, entityId, {
        ...data,
        caseId: caseId!,
        entityId: entityId,
      }),
  });
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: ["entities", workspaceId, caseId],
    });
    queryClient.invalidateQueries({
      queryKey: ["entity", workspaceId, caseId, entityId],
    });
    toast.success("Entidad actualizada correctamente");
  };

  const onError = (error: Error) => {
    toast.error("Error al actualizar entidad", {
      description:
        error.message ||
        "Se produjo un error en nuestro sistema, intenta nuevamente.",
    });
  };

  const onSubmit = (data: UpdateEntitySchemaType) => {
    updateEntityMutation(data, {
      onSuccess,
      onError,
    });
  };

  return { onSubmit, isPending, isSuccess, reset };
};
