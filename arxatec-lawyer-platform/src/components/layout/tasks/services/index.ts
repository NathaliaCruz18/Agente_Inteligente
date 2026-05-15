import { axiosInstance } from "@/interceptors";
import type { Response, Space } from "@/types";
import type { GetSpacesResponse } from "../types";

export const getSpaces = async (
  workspaceId: string
): Promise<GetSpacesResponse> => {
  const { data } = await axiosInstance.get<Response<GetSpacesResponse>>(
    `/${workspaceId}/kanban/spaces`
  );

  if (!data.data) throw new Error("No spaces found.");
  return data.data;
};

export const createSpace = async (
  workspaceId: string,
  name: string,
  icon: string
) => {
  await axiosInstance.post(`/${workspaceId}/kanban/spaces`, {
    name,
    icon,
  });
};

export const updateSpace = async (
  workspaceId: string,
  spaceId: string,
  name: string,
  icon: string
) => {
  await axiosInstance.put(`/${workspaceId}/kanban/spaces/${spaceId}`, {
    name,
    icon,
  });
};

export const getSpace = async (workspaceId: string, spaceId: string) => {
  const { data } = await axiosInstance.get<Response<Space>>(
    `/${workspaceId}/kanban/spaces/${spaceId}`
  );
  if (!data.data) throw new Error("No se encontró el espacio.");

  return data.data;
};

export const deleteSpace = async (workspaceId: string, spaceId: string) => {
  await axiosInstance.delete(`/${workspaceId}/kanban/spaces/${spaceId}`);
};
