import { useCaseParams } from "@/modules/cases/hooks";
import { useMutation } from "@tanstack/react-query";
import { createSummary } from "../../services";
import { toast } from "sonner";

export const useCreateSummary = () => {
  const { workspaceId, caseId } = useCaseParams();

  const { mutateAsync: createSummaryMutationAsyncRaw, isPending } = useMutation(
    {
      mutationFn: () => createSummary(workspaceId!, caseId!),
    }
  );

  const createSummaryMutationAsync = async (): Promise<string> => {
    const promise = createSummaryMutationAsyncRaw();

    toast.promise(promise, {
      loading: "Creando resumen del caso...",
      success: "Resumen del caso creado correctamente.",
      error: "Error al crear el resumen del caso",
    });

    return promise;
  };

  const createSummaryMutationWithToast = () => {
    void createSummaryMutationAsync();
  };

  return {
    createSummaryMutation: createSummaryMutationWithToast,
    createSummaryMutationAsync,
    isPending,
  };
};
