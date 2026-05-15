import { axiosInstance } from "@/interceptors";
import type { CaseSummary, CaseSummaryListItem, Response } from "@/types";

export const getSummaries = async (
  workspaceId: string,
  caseId: string
): Promise<CaseSummaryListItem[]> => {
  const { data } = await axiosInstance.get<Response<CaseSummaryListItem[]>>(
    `/${workspaceId}/cases/summary/${caseId}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el resumen");
  }
  return data.data;
};

export const getSummary = async (
  workspaceId: string,
  caseId: string,
  id: string
): Promise<CaseSummary> => {
  const { data } = await axiosInstance.get<Response<CaseSummary>>(
    `/${workspaceId}/cases/summary/${caseId}/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el resumen");
  }
  return data.data;
};

export const createSummary = async (
  workspaceId: string,
  caseId: string
): Promise<string> => {
  const { data } = await axiosInstance.post<Response<string>>(
    `/${workspaceId}/cases/summary`,
    {
      case_id: caseId,
    }
  );
  if (!data.data) {
    throw new Error("No se pudo crear el resumen");
  }
  return data.data;
};
