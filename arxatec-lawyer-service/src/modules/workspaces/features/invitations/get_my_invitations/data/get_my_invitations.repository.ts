import prisma from '../../../../../../config/prisma_client';

export async function getMyInvitationsRepository(email: string) {
  return await prisma.workspace_invitations.findMany({
    where: {
      email,
      status: 'pending',
    },
    include: {
      workspace: {
        select: {
          id: true,
          public_id: true,
          name: true,
          avatar: true,
        },
      },
      inviter: {
        include: {
          user: {
            select: {
              first_name: true,
              last_name: true,
              email: true,
            },
          },
        },
      },
    },
  });
}
