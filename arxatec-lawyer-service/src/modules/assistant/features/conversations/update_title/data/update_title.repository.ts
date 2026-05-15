import prisma from '../../../../../../config/prisma_client';

export async function findConversationWithMessages(conversationId: string, workspaceId: string) {
  return prisma.assistant_conversations.findFirst({
    where: {
      id: conversationId,
      workspace_id: workspaceId,
    },
  });
}

export async function updateConversationTitle(conversationId: string, title: string | null) {
  return prisma.assistant_conversations.update({
    where: { id: conversationId },
    data: {
      title,
      updated_at: new Date(),
    },
    select: {
      id: true,
      title: true,
      updated_at: true,
    },
  });
}
