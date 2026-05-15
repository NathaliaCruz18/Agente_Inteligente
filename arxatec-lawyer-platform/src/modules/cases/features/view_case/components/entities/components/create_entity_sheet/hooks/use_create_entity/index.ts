import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { CreateEntitySchemaType } from "../../types";
import { createEntity } from "../../services";
import { useCaseParams } from "@/modules/cases/hooks";

export const useCreateEntity = (onClose?: () => void) => {
  const { workspaceId, caseId } = useCaseParams();
  const { mutate: createEntityMutation, isPending } = useMutation({
    mutationFn: (data: CreateEntitySchemaType) =>
      createEntity(workspaceId!, caseId!, {
        ...data,
        caseId: caseId!,
      }),
  });
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: ["entities", workspaceId, caseId],
    });
    toast.success("Entidad creada correctamente");
    onClose?.();
  };

  const onError = (error: Error) => {
    toast.error("Error al crear entidad", {
      description: error.message || "Se produjo un error al crear la entidad",
    });
  };

  const onSubmit = (data: CreateEntitySchemaType) => {
    createEntityMutation(data, {
      onSuccess,
      onError,
    });
  };

  return { onSubmit, isPending };
};
