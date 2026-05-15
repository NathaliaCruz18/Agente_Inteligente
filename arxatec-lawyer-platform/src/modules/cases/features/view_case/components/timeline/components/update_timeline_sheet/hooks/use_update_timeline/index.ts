import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCaseParams } from "@/modules/cases/hooks";
import { updateTimeline } from "../../services";
import type { UpdateTimelineFormValues } from "../../types";
import type { CaseTimeline } from "@/types";

interface UseUpdateTimelineOptions {
  timeline: CaseTimeline | null;
}

export const useUpdateTimeline = (
  { timeline }: UseUpdateTimelineOptions,
  onClose?: () => void
) => {
  const { workspaceId, caseId } = useCaseParams();
  const queryClient = useQueryClient();

  const {
    mutate: mutateUpdate,
    isPending,
    reset,
  } = useMutation({
    mutationFn: (values: UpdateTimelineFormValues) =>
      updateTimeline(workspaceId!, caseId!, timeline!.id, {
        case_timeline_id: timeline!.id,
        date_iso: values.date_iso,
        precision: values.precision,
        title: values.title,
        description: values.description,
        participants: values.participants
          ? values.participants.split(",").map((p) => p.trim())
          : [],
        page: values.page,
        evidence: values.evidence,
      }),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: ["timeline", workspaceId, caseId],
    });
    toast.success("Situación actualizada correctamente");
    onClose?.();
  };

  const onError = (error: Error) => {
    toast.error("Error al actualizar la situación", {
      description:
        error.message ||
        "Se produjo un error al actualizar la situación, intenta nuevamente.",
    });
  };

  const onSubmit = (values: UpdateTimelineFormValues) =>
    mutateUpdate(values, { onSuccess, onError });

  return { onSubmit, isPending, reset };
};
