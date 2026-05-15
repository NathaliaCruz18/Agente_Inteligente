import { axiosInstance } from "@/interceptors";

export async function archiveCase(
  workspaceId: string,
  caseId: string,
): Promise<void> {
  await axiosInstance.patch(
    `/${workspaceId}/cases/manage/archive/${caseId}`,
  );
}

export async function deleteCase(
  workspaceId: string,
  caseId: string,
): Promise<void> {
  await axiosInstance.delete(`/${workspaceId}/cases/manage/${caseId}`);
}
