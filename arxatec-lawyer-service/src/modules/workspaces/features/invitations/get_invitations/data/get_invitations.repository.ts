import prisma from '../../../../../../config/prisma_client';

export function getWorkspaceInvitations(workspaceId: string) {
  return prisma.workspace_invitations.findMany({
    where: {
      workspace_id: workspaceId,
    },
    include: {
      inviter: {
        include: {
          user: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              email: true,
              profile_image: true,
            },
          },
        },
      },
    },
    orderBy: {
      created_at: 'desc',
    },
  });
}
