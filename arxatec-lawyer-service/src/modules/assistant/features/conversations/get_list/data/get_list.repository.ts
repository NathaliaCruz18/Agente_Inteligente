import prisma from '../../../../../../config/prisma_client';

type Filters = {
  search?: string;
};

const buildWhere = (workspaceId: string, filters: Filters) => {
  return {
    workspace_id: workspaceId,
    ...(filters.search && {
      title: { contains: filters.search, mode: 'insensitive' as const },
    }),
  };
};

export function findConversations(workspaceId: string, filters: Filters) {
  return prisma.assistant_conversations.findMany({
    where: buildWhere(workspaceId, filters),
    orderBy: { updated_at: 'desc' },
    select: {
      id: true,
      title: true,
      is_draft: true,
      folder_id: true,
      created_at: true,
      updated_at: true,
    },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
