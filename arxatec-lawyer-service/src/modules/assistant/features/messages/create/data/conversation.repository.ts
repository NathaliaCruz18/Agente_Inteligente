import prisma from '../../../../../../config/prisma_client';
import { AppError } from '../../../../../../utils';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import { MODULES_FILES } from '../../../../../../types';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { createFolderWithChecks } from '../../../../../documents/features/folders/create/data/create.repository';

export async function validateConversationBelongsToWorkspace(
  conversationId: string,
  workspaceId: string,
): Promise<boolean> {
  const conversation = await prisma.assistant_conversations.findFirst({
    where: {
      id: conversationId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
    },
  });
  return conversation !== null;
}

export async function getConversationForFolder(conversationId: string, workspaceId: string) {
  return prisma.assistant_conversations.findFirst({
    where: {
      id: conversationId,
      workspace_id: workspaceId,
    },
    select: { id: true, title: true, folder_id: true },
  });
}

export async function markConversationNotDraft(conversationId: string) {
  await prisma.assistant_conversations.update({
    where: { id: conversationId },
    data: { is_draft: false },
  });
}

export async function resolveAssistantFolderForConversation(
  conversationId: string,
  workspaceId: string,
): Promise<{ id: string }> {
  const conversation = await prisma.assistant_conversations.findFirst({
    where: { id: conversationId, workspace_id: workspaceId },
    select: { id: true, title: true, folder_id: true },
  });

  if (!conversation) {
    throw new AppError(
      ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (conversation.folder_id) {
    const folder = await prisma.folders.findFirst({
      where: {
        id: conversation.folder_id,
        workspace_id: workspaceId,
        archived: false,
      },
      select: { id: true },
    });
    if (folder) return folder;
  }

  const folderName = `${conversation.title ?? 'Conversación'} - ${conversation.id}`;
  const folder = await getOrCreateAssistantFolder(workspaceId, folderName);
  await prisma.assistant_conversations.update({
    where: { id: conversationId },
    data: { folder_id: folder.id },
  });
  return folder;
}

export async function findAssistantFilesInFolder(
  workspaceId: string,
  folderId: string,
  fileIds: string[],
): Promise<{ id: string }[]> {
  if (fileIds.length === 0) return [];
  return prisma.files.findMany({
    where: {
      id: { in: fileIds },
      workspace_id: workspaceId,
      archived: false,
      module: toPrismaModuleFile(MODULES_FILES.ASSISTANT),
      file_folders: {
        some: { folder_id: folderId },
      },
    },
    select: { id: true },
  });
}

export async function getConversationMessagesCount(conversationId: string): Promise<number> {
  return prisma.assistant_messages.count({
    where: {
      conversation_id: conversationId,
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

export async function getOrCreateAssistantFolder(workspaceId: string, name: string) {
  const found = await findAssistantFolderByName(workspaceId, name);
  if (found) return found;
  const created = await createFolderWithChecks({
    name,
    workspace_id: workspaceId,
    parent_id: null,
    module: MODULES_FILES.ASSISTANT,
  });
  return { id: created.id };
}
