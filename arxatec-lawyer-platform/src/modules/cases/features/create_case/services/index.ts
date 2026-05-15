import { axiosInstance } from "@/interceptors";
import type { CreateCaseRequest } from "../types";
import type { Response, Case } from "@/types";

export const createCase = async (
  workspace_id: string,
  createCaseRequest: CreateCaseRequest,
): Promise<Case> => {
  const { data } = await axiosInstance.post<Response<Case>>(
    `/${workspace_id}/cases/manage/`,
    createCaseRequest,
  );
  if (!data.data) throw new Error("No se pudo crear el caso");
  return data.data;
};
