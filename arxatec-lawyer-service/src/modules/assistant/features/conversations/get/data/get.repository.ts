import prisma from '../../../../../../config/prisma_client';

export async function findConversationById(workspaceId: string, conversationId: string) {
  return prisma.assistant_conversations.findFirst({
    where: {
      id: conversationId,
      workspace_id: workspaceId,
    },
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
