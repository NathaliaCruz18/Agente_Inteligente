import prisma from '../../../../../../config/prisma_client';

export function findWorkspaceById(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      id: true,
    },
  });
}

export function findWorkspaceAssetsForDeletion(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      id: true,
      avatar: true,
      files: { select: { key: true } },
      contacts: { select: { profile_image: true } },
    },
  });
}

export function deleteWorkspace(workspaceId: string) {
  return prisma.workspaces.delete({
    where: { id: workspaceId },
    select: { id: true },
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
