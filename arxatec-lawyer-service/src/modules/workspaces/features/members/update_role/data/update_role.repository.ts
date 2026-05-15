import prisma from '../../../../../../config/prisma_client';
import { mapWorkspaceRoleToPrisma } from '../../../../../../infrastructure/mappers/workspaces';
import { WorkspaceRole } from '../../../../../../types';

export function findWorkspaceMember(workspaceId: string, userId: string) {
  return prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspaceId,
      user_id: userId,
    },
    select: {
      id: true,
      role: true,
    },
  });
}

export function updateMemberRole(memberId: string, role: WorkspaceRole) {
  return prisma.workspace_member.update({
    where: { id: memberId },
    data: {
      role: mapWorkspaceRoleToPrisma(role),
    },
  });
}
