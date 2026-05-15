import { axiosInstance } from "@/interceptors";
import type { Invitation, Response } from "@/types";

export const getInvitations = async (
  workspaceId: string
): Promise<Invitation[]> => {
  const { data } = await axiosInstance.get<Response<Invitation[]>>(
    `/workspaces/${workspaceId}/invitations/me`
  );
  if (!data.data) throw new Error("No se pudo obtener las invitaciones");
  return data.data;
};

export const acceptInvitation = async (
  invitationId: string,
  workspaceId: string
): Promise<void> => {
  await axiosInstance.post(`/workspaces/${workspaceId}/invitations/accept`, {
    invitation_id: invitationId,
  });
};

export const cancelInvitation = async (
  invitationId: string,
  workspaceId: string
): Promise<void> => {
  await axiosInstance.post(`/workspaces/${workspaceId}/invitations/cancel`, {
    invitation_id: invitationId,
  });
};
