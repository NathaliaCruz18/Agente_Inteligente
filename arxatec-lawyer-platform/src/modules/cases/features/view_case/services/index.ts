import { axiosInstance } from "@/interceptors";
import type { Response, Case } from "@/types";

export const getCase = async (
  workspace_id: string,
  id: string
): Promise<Case> => {
  const { data } = await axiosInstance.get<Response<Case>>(
    `/${workspace_id}/cases/manage/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el caso");
  }
  return data.data;
};
