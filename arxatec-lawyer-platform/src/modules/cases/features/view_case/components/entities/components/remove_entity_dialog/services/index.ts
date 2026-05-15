import { axiosInstance } from "@/interceptors";

export const deleteEntity = async (
  workspaceId: string,
  caseId: string,
  entityId: string
) => {
  await axiosInstance.delete(
    `/${workspaceId}/cases/entities/${caseId}/${entityId}`
  );
};
