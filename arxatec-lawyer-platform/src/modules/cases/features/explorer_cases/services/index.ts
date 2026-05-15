import { axiosInstance, clientAxiosInstance } from "@/interceptors";
import { type Response } from "@/types";
import type { ExplorerCasesResponse, CaseExploreResponse } from "../types";

export const explorerCases = async (
  page: number,
  search?: string
): Promise<ExplorerCasesResponse> => {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", "20");
  if (search) {
    params.set("search", search);
  }
  const { data } = await clientAxiosInstance.get<
    Response<ExplorerCasesResponse>
  >(`/cases/public?${params.toString()}`);
  if (!data.data) {
    throw new Error("No se pudo obtener los casos");
  }
  return data.data;
};

export const takeCase = async (
  workspaceId: string,
  id: string
): Promise<{ id: string }> => {
  const { data } = await axiosInstance.post<Response<{ id: string }>>(
    `/${workspaceId}/cases/explore/${id}/take`
  );
  if (!data.data) throw new Error("No se pudo tomar el caso");
  return data.data;
};

export const getCaseExplore = async (
  id: string
): Promise<CaseExploreResponse> => {
  const { data } = await clientAxiosInstance.get<Response<CaseExploreResponse>>(
    `/cases/public/${id}`
  );
  if (!data.data) throw new Error("No se pudo obtener el caso");
  return data.data;
};
