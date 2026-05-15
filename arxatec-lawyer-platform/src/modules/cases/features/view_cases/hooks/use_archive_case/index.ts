import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCaseParams } from "@/modules/cases/hooks";
import { archiveCase } from "../../services";

export function useArchiveCase() {
  const queryClient = useQueryClient();
  const { workspaceId } = useCaseParams();

  return useMutation({
    mutationFn: (caseId: string) => {
      if (!workspaceId) {
        return Promise.reject(new Error("Sin workspace"));
      }
      return archiveCase(workspaceId, caseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["case"] });
    },
  });
}
