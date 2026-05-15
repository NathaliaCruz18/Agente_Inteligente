import { axiosInstance } from "@/interceptors";
import type { CreateTimelineRequest } from "../types";

export const createTimeline = async (
  workspaceId: string,
  caseId: string,
  payload: CreateTimelineRequest
): Promise<void> => {
  await axiosInstance.post(`/${workspaceId}/cases/timeline/${caseId}`, payload);
};
