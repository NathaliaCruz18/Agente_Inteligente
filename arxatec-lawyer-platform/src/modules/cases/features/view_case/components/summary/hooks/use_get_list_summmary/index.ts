import { useCaseParams } from "@/modules/cases/hooks";
import { useQuery } from "@tanstack/react-query";
import { getSummaries } from "../../services";

export const useGetListSummary = () => {
  const { workspaceId, caseId } = useCaseParams();
  return useQuery({
    queryKey: ["summaries", workspaceId, caseId],
    queryFn: () => getSummaries(workspaceId!, caseId!),
    enabled: !!caseId,
  });
};
