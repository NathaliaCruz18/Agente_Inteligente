import prisma from '../../../../../../config/prisma_client';

export async function getWorkspaceTokenCredits(workspaceId: string) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      id: true,
      subscription: {
        select: {
          plan: {
            select: {
              credits_limit: true,
            },
          },
        },
      },
      token_usage: {
        where: {
          year: currentYear,
          month: currentMonth,
        },
        select: {
          tokens_used: true,
          credits_used: true,
        },
      },
    },
  });
}
