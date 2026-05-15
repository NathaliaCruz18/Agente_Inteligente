import prisma from '../../../../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import { MODULES_FILES } from '../../../../../../types';
import { UpdateRequest } from '../domain/update.payload';

export function getConversationById(conversationId: string, workspaceId: string) {
  return prisma.assistant_conversations.findFirst({
    where: {
      id: conversationId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
      title: true,
    },
  });
}

export async function updateConversation(conversationId: string, updates: UpdateRequest) {
  return prisma.assistant_conversations.update({
    where: { id: conversationId },
    data: {
      ...updates,
    },
  });
}

export async function findAssistantFolderByName(workspaceId: string, name: string) {
  return prisma.folders.findFirst({
    where: {
      workspace_id: workspaceId,
      parent_id: null,
      name,
      module: toPrismaModuleFile(MODULES_FILES.ASSISTANT),
      archived: false,
    },
    select: { id: true },
  });
}

export const updateFolderName = async (folderId: string, newName: string) => {
  return prisma.folders.update({
    where: { id: folderId },
    data: {
      name: newName,
      updated_at: new Date(),
    },
    select: {
      id: true,
      name: true,
      updated_at: true,
    },
  });
};
