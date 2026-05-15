import { axiosInstance } from "@/interceptors";
import type { Response, WorkspaceResume } from "@/types";

export const getWorkspaces = async (): Promise<WorkspaceResume[]> => {
  const { data } = await axiosInstance.get<Response<WorkspaceResume[]>>(
    "/workspaces"
  );
  if (!data.data) throw new Error("No se pudo obtener los espacios de trabajo");
  return data.data;
};

export const createWorkspace = async (name: string) => {
  await axiosInstance.post("/workspaces", { name });
};

export const deleteWorkspace = async (workspaceId: string) => {
  await axiosInstance.delete(`/workspaces/${workspaceId}`);
};
