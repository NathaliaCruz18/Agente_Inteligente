import { axiosInstance } from "@/interceptors";

export const deleteTimeline = async (
  workspaceId: string,
  caseId: string,
  caseTimelineId: string
): Promise<void> => {
  await axiosInstance.delete(
    `/${workspaceId}/cases/timeline/${caseId}/${caseTimelineId}`
  );
};
