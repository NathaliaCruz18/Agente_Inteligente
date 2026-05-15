import { axiosInstance } from "@/interceptors";
import type { CreateEntitySchemaType } from "../types";

export interface CreateEntityRequest extends CreateEntitySchemaType {
  caseId: string;
}

export const createEntity = async (
  workspaceId: string,
  caseId: string,
  createEntityRequest: CreateEntityRequest
) => {
  await axiosInstance.post(
    `/${workspaceId}/cases/entities/${caseId}`,
    createEntityRequest
  );
};
