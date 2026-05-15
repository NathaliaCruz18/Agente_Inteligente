import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCaseParams } from "@/modules/cases/hooks";
import { deleteTimeline } from "../../services";

export const useRemoveTimeline = () => {
  const queryClient = useQueryClient();
  const { workspaceId, caseId } = useCaseParams();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: (timelineId: string) =>
      deleteTimeline(workspaceId!, caseId!, timelineId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["timeline", workspaceId, caseId],
      });
    },
    onError: (error: Error) => {
      toast.error("Error al eliminar la situación.", {
        description: error.message,
      });
    },
  });

  const handleRemoveTimeline = (timelineId: string) => {
    toast.promise(mutateAsync(timelineId), {
      loading: "Eliminando situación...",
      success: "Situación eliminada correctamente.",
      error: "Error al eliminar la situación.",
    });
  };

  return { handleRemoveTimeline, isPending };
};
