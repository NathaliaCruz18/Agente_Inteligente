import { axiosInstance } from "@/interceptors";
import type { UpdateTimelineRequest } from "../types";

export const updateTimeline = async (
  workspaceId: string,
  caseId: string,
  caseTimelineId: string,
  payload: UpdateTimelineRequest
): Promise<void> => {
  await axiosInstance.patch(
    `/${workspaceId}/cases/timeline/${caseId}/${caseTimelineId}`,
    payload
  );
};
