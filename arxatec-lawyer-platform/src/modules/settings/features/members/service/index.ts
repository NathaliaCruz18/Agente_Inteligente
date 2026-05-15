import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { Member } from "../types";
import type { Guest, WorkspaceRole } from "@/types/workspace";

export const getMembers = async (workspaceId: string): Promise<Member[]> => {
  const { data } = await axiosInstance.get<Response<Member[]>>(
    `/workspaces/${workspaceId}/members`
  );
  if (!data.data) throw new Error("No se pudo obtener los miembros");
  return data.data;
};

export const getInvitations = async (workspaceId: string): Promise<Guest[]> => {
  const { data } = await axiosInstance.get<Response<Guest[]>>(
    `/workspaces/${workspaceId}/invitations`
  );
  if (!data.data) throw new Error("No se pudo obtener las invitaciones");
  return data.data;
};

export const inviteMember = async (
  workspaceId: string,
  email: string,
  role?: string
): Promise<void> => {
  await axiosInstance.post(`/workspaces/${workspaceId}/invitations`, {
    email,
    role,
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

export const updateMemberRole = async (
  workspaceId: string,
  memberId: string,
  role: WorkspaceRole
): Promise<void> => {
  await axiosInstance.patch(`/workspaces/${workspaceId}/members`, {
    user_id: memberId,
    role,
  });
};

export const removeMember = async (
  workspaceId: string,
  memberId: string
): Promise<void> => {
  await axiosInstance.delete(`/workspaces/${workspaceId}/members`, {
    data: {
      user_id: memberId,
    },
  });
};
