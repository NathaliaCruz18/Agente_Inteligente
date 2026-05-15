import { useCaseParams } from "@/modules/cases/hooks";
import { getSummary } from "../../services";
import { useQuery } from "@tanstack/react-query";

export const useGetSummary = (id: string) => {
  const { workspaceId, caseId } = useCaseParams();
  return useQuery({
    queryKey: ["summary", workspaceId, caseId, id],
    queryFn: () => getSummary(workspaceId!, caseId!, id),
    enabled: !!caseId && !!id,
  });
};
