import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { UpdateEntitySchemaType, Entity } from "../types";

export interface UpdateEntityRequest extends UpdateEntitySchemaType {
  caseId: string;
  entityId: string;
}

export const updateEntity = async (
  workspaceId: string,
  caseId: string,
  entityId: string,
  updateEntityRequest: UpdateEntityRequest
) => {
  const { data } = await axiosInstance.patch(
    `/${workspaceId}/cases/entities/${caseId}/${entityId}`,
    updateEntityRequest
  );
  return data;
};

export const getEntity = async (
  workspaceId: string,
  caseId: string,
  entityId: string
): Promise<Entity> => {
  const { data } = await axiosInstance.get<Response<Entity>>(
    `/${workspaceId}/cases/entities/${caseId}/${entityId}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener la entidad");
  }
  return data.data;
};
