import { ActorType } from '../../../../../../types';
import prisma from '../../../../../../config/prisma_client';
import type { CreatePayload } from '../domain/create.payload';

export async function createAssistantMessage(data: CreatePayload) {
  return prisma.assistant_messages.create({
    data: {
      conversation_id: data.conversation_id,
      role: data.role as ActorType,
      content: data.content,
    },
  });
}

export async function createAssistantMessageFiles(messageId: string, fileIds: string[]) {
  if (fileIds.length === 0) return;
  await prisma.assistant_message_files.createMany({
    data: fileIds.map((file_id) => ({ message_id: messageId, file_id })),
    skipDuplicates: true,
  });
}

export type AssistantMessageReferenceInput = {
  file_key: string | null;
  title_reference: string | null;
};

export async function createAssistantMessageReferences(
  messageId: string,
  references: AssistantMessageReferenceInput[],
) {
  const rows = references.filter(
    (ref) =>
      (ref.file_key !== null && ref.file_key !== '') ||
      (ref.title_reference !== null && ref.title_reference !== ''),
  );
  if (rows.length === 0) return;
  await prisma.assistant_message_references.createMany({
    data: rows.map((ref, index) => ({
      message_id: messageId,
      sort_order: index,
      file_key: ref.file_key,
      title_reference: ref.title_reference,
    })),
  });
}

export async function saveTranscription(fileId: string, content: string) {
  return prisma.files_transcription.create({
    data: {
      file_id: fileId,
      content,
    },
  });
}

export async function getFilesMetaByIds(fileIds: string[], workspaceId: string) {
  if (fileIds.length === 0) return [];
  return prisma.files.findMany({
    where: {
      id: { in: fileIds },
      workspace_id: workspaceId,
      archived: false,
    },
    select: { id: true, name: true, mime_type: true, key: true },
  });
}
