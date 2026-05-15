import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { GetEntitiesResponse } from "../types";

export const getEntities = async (
  workspaceId: string,
  caseId: string,
  page: number
): Promise<GetEntitiesResponse> => {
  const params = {
    page,
    limit: 20,
  };
  const { data } = await axiosInstance.get<Response<GetEntitiesResponse>>(
    `/${workspaceId}/cases/entities/${caseId}`,
    { params }
  );
  if (!data.data) throw new Error("No se pudo obtener las entidades");
  return data.data;
};
