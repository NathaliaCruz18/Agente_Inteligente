import { axiosInstance } from "@/interceptors";
import type { Response, Workspace } from "@/types";

export const getWorkspace = async (workspaceId: string) => {
  const { data } = await axiosInstance.get<Response<Workspace>>(
    `/workspaces/${workspaceId}`
  );

  if (!data.data) throw new Error("No se pudo obtener el espacio de trabajo ");

  return data.data;
};

export const updateWorkspace = async (workspaceId: string, data: FormData) => {
  await axiosInstance.put(`/workspaces/${workspaceId}`, data);
};
