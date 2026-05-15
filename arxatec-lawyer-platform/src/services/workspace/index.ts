import { axiosInstance } from "@/interceptors";
import type { Response, Workspace, WorkspaceResume } from "@/types";

export const getWorkspaces = async (): Promise<WorkspaceResume[]> => {
  const { data } = await axiosInstance.get<Response<WorkspaceResume[]>>(
    "/workspaces"
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los espacios de trabajo");
  }
  return data.data;
};

export const getWorkspace = async (workspaceId: string) => {
  const { data } = await axiosInstance.get<Response<Workspace>>(
    `/workspaces/${workspaceId}`
  );

  if (!data.data) throw new Error("No se pudo obtener el espacio de trabajo ");

  return data.data;
};

export const createWorkspace = async (name: string): Promise<string> => {
  const { data } = await axiosInstance.post<Response<string>>("/workspaces", {
    name,
  });
  if (!data.data) {
    throw new Error("No se pudo crear la organización");
  }
  return data.data;
};
