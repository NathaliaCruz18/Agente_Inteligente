import prisma from '../../../../../../config/prisma_client';

export async function getWorkspaceWithPlan(workspaceId: string) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  return await prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      id: true,
      public_id: true,
      name: true,
      avatar: true,
      storage_used: true,
      storage_limit: true,
      created_at: true,
      updated_at: true,
      subscription: {
        select: {
          status: true,
          current_period_start: true,
          current_period_end: true,
          plan: {
            select: {
              code: true,
              name: true,
              credits_limit: true,
              storage_limit: true,
              max_users: true,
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
