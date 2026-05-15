import { axiosInstance } from "@/interceptors";
import type { CaseTimelineListResult } from "../types";
import type { Response } from "@/types";

export const getTimelineList = async (
  workspaceId: string,
  caseId: string,
  page: number
): Promise<CaseTimelineListResult> => {
  const params = {
    page,
    limit: 20,
  };

  const { data } = await axiosInstance.get<Response<CaseTimelineListResult>>(
    `/${workspaceId}/cases/timeline/${caseId}`,
    { params }
  );

  if (!data.data) {
    throw new Error("No se pudo obtener la cronología del caso");
  }

  return data.data;
};
