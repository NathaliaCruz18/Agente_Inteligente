import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCaseParams } from "@/modules/cases/hooks";
import type { CreateTimelineFormValues } from "../../types";
import { createTimeline } from "../../services";

export const useCreateTimeline = (onClose?: () => void) => {
  const { workspaceId, caseId } = useCaseParams();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (values: CreateTimelineFormValues) =>
      createTimeline(workspaceId!, caseId!, {
        ...values,
        case_id: caseId!,
        participants: values.participants
          ? values.participants.split(",").map((p) => p.trim())
          : [],
      }),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: ["timeline", workspaceId, caseId],
    });
    toast.success("Situación creada correctamente");
    onClose?.();
  };

  const onError = (error: Error) => {
    toast.error("Error al crear la situación", {
      description:
        error.message ||
        "Se produjo un error al crear la situación, intenta nuevamente.",
    });
  };

  const onSubmit = (values: CreateTimelineFormValues) =>
    mutate(values, {
      onSuccess,
      onError,
    });

  return { onSubmit, isPending };
};
