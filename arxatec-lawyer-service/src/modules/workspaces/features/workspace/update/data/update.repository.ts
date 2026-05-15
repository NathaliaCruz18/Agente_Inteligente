import prisma from '../../../../../../config/prisma_client';
import { UpdateRequest } from '../domain/update.payload';

export function getWorkspaceById(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      id: true,
      avatar: true,
    },
  });
}

export function findWorkspaceMember(workspaceId: string, userId: string) {
  return prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspaceId,
      user_id: userId,
    },
    select: {
      role: true,
    },
  });
}

export async function updateWorkspace(workspaceId: string, updateData: UpdateRequest & { avatar?: string | null }) {
  const updateFields: { name?: string; avatar?: string | null } = {};

  if (updateData.name !== undefined) {
    updateFields.name = updateData.name;
  }

  if (updateData.avatar !== undefined) {
    updateFields.avatar = updateData.avatar;
  }

  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: updateFields,
  });
}
