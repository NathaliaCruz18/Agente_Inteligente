import prisma from '../../../../../../config/prisma_client';

interface CreateConversation {
  title?: string | null;
  workspace_id: string;
}

export function createConversation(data: CreateConversation) {
  return prisma.assistant_conversations.create({
    data: {
      title: data.title ?? null,
      workspace_id: data.workspace_id,
      is_draft: true,
    },
  });
}

