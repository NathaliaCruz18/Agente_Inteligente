import type { Express, Response } from 'express';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { logger } from '../../../../../../config';
import { AppError } from '../../../../../../utils';
import {
  ASSISTANT_MESSAGES,
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { uploadFile } from '../../../../../../infrastructure';
import {
  createFile,
  createFileFolder,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
} from '../../../../../documents/features/files/upload/data/upload.repository';
import { extractTextFromBuffer } from '../../../../../documents/shared/domain/text_extractor.service';
import { ACTOR_TYPE, MODULES_FILES, type PlanSnapshot } from '../../../../../../types';
import type { CreatePayload } from '../domain/create.payload';
import {
  findAssistantFilesInFolder,
  markConversationNotDraft,
  resolveAssistantFolderForConversation,
} from '../data/conversation.repository';
import {
  createAssistantMessage,
  createAssistantMessageFiles,
  getFilesMetaByIds,
  saveTranscription,
} from '../data/message.repository';
import { streamAssistantQueryAndSave } from './sse_stream.service';

type FileIngestRow = { id: string; name: string; mime_type: string | null; key: string };

export async function handleMessageWithFiles(
  data: CreatePayload,
  files: Express.Multer.File[],
  userId: string,
  workspaceId: string,
  res: Response,
  plan: PlanSnapshot,
  existingFileIdsInput?: string[],
) {
  const existingFileIds = [...new Set(existingFileIdsInput ?? [])];

  if (files.length === 0 && existingFileIds.length === 0) {
    throw new AppError(
      'Se requiere al menos un archivo.',
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const folder = await resolveAssistantFolderForConversation(data.conversation_id, workspaceId);
  const keyPrefix = `private/users/${userId}/folders/root/assistant/${folder.id}`;

  let existingForMessage: FileIngestRow[] = [];

  if (existingFileIds.length > 0) {
    const validated = await findAssistantFilesInFolder(
      workspaceId,
      folder.id,
      existingFileIds,
    );
    if (validated.length !== existingFileIds.length) {
      throw new AppError(
        ASSISTANT_MESSAGES.EXISTING_ASSISTANT_FILES_INVALID,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
    const rows = await getFilesMetaByIds(existingFileIds, workspaceId);
    const rowById = new Map(rows.map((r) => [r.id, r] as const));
    existingForMessage = existingFileIds.map((id) => {
      const row = rowById.get(id);
      if (!row) {
        throw new AppError(
          ASSISTANT_MESSAGES.EXISTING_ASSISTANT_FILES_INVALID,
          HttpStatusCodes.BAD_REQUEST.code,
        );
      }
      return row;
    });
  }

  const totalSize = files.reduce((acc, file) => acc + file.size, 0);
  const workspaceStorage = await getWorkspaceStorage(workspaceId);

  if (workspaceStorage && totalSize > 0) {
    const currentUsed = workspaceStorage.storage_used;
    const limit = workspaceStorage.subscription?.plan.storage_limit;

    if (limit == null) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.STORAGE_CAPACITY_VALIDATION_ERROR,
        HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
      );
    }

    if (currentUsed + BigInt(totalSize) > limit) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.STORAGE_QUOTA_EXCEEDED_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
  }

  const createdFiles: FileIngestRow[] = [];

  for (const file of files) {
    const uploaded = await uploadFile(file, keyPrefix);

    const fileCreated = await createFile({
      name: file.originalname,
      workspaceId,
      mimeType: file.mimetype,
      size: file.size,
      key: uploaded.key,
      module: MODULES_FILES.ASSISTANT,
    });

    await createFileFolder(fileCreated.id, folder.id);
    await incrementWorkspaceStorage(workspaceId, file.size);

    createdFiles.push({
      id: fileCreated.id,
      name: fileCreated.name,
      mime_type: fileCreated.mime_type,
      key: uploaded.key,
    });

    try {
      const extractedText = await extractTextFromBuffer(file.buffer, file.mimetype);

      if (extractedText) {
        await saveTranscription(fileCreated.id, extractedText);
      }
    } catch (error) {
      logger.error({
        msg: 'Error extracting transcription from assistant file',
        error,
        file_id: fileCreated.id,
        mime_type: file.mimetype,
      });
    }
  }

  const allFilesForMessage = [...existingForMessage, ...createdFiles];

  const messageUser = await createAssistantMessage(data);
  await markConversationNotDraft(data.conversation_id);

  await createAssistantMessageFiles(
    messageUser.id,
    allFilesForMessage.map((f) => f.id),
  );

  await axiosAssistantInstance.post('/messages/ingest', {
    conversation_id: data.conversation_id,
    workspace_id: workspaceId,
    message_id: messageUser.id,
    message: data.content,
    role: ACTOR_TYPE.LAWYER,
    created_at:
      typeof messageUser.created_at === 'string'
        ? messageUser.created_at
        : ((messageUser.created_at as Date)?.toISOString?.() ?? ''),
  });

  for (const file of allFilesForMessage) {
    await axiosAssistantInstance.post('/file-messages/ingest', {
      file_url: file.key,
      conversation_id: data.conversation_id,
      workspace_id: workspaceId,
      file_id: file.id,
      file_name: file.name,
      mime_type: file.mime_type ?? 'application/octet-stream',
    });
  }

  await streamAssistantQueryAndSave(data, userId, workspaceId, res, plan);
}
