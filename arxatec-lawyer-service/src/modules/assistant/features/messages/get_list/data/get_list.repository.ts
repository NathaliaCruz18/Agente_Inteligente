import prisma from '../../../../../../config/prisma_client';
import { AssistantMessageWithFiles } from '../domain/get_list.types'

export async function getAssistantMessages(
  conversationId: string,
): Promise<AssistantMessageWithFiles[]> {
  return prisma.assistant_messages.findMany({
    where: {
      conversation_id: conversationId,
    },
    orderBy: {
      created_at: 'asc',
    },
    include: {
      message_files: {
        include: {
          file: {
            select: {
              id: true,
              name: true,
              key: true,
              mime_type: true,
              size: true,
            },
          },
        },
      },
      message_references: {
        orderBy: { sort_order: 'asc' },
      },
    },
  }) as Promise<AssistantMessageWithFiles[]>;
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}

export async function findConversationById(conversationId: string, workspaceId: string) {
  return prisma.assistant_conversations.findFirst({
    where: {
      id: conversationId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
    },
  });
}