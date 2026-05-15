import type { Express } from 'express';
import path from 'path';
import { buildUserFolderStoragePrefix, uploadFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { MODULES_FILES } from '../../../../../../types';
import {
  createFile,
  createFileFolder,
  findFileByNameInFolder,
  findFolderByTaskId,
  findTaskForAttachments,
  getOrCreateFolder,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
  saveTranscription,
  setFolderTaskId,
} from '../data/upload.repository';
import { extractTextFromBuffer } from '../../../../../documents/shared/domain/text_extractor.service';

export const uploadAttachmentService = async (
  file: Express.Multer.File,
  userId: string,
  workspaceId: string,
  taskId: string,
) => {
  const task = await findTaskForAttachments(taskId, workspaceId);

  if (!task)
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  let attachmentsFolder = await findFolderByTaskId(taskId, workspaceId);

  if (!attachmentsFolder) {
    const nameFolder = `${task.title} - ${task.id}`;
    attachmentsFolder = await getOrCreateFolder(workspaceId, nameFolder, null, MODULES_FILES.TASKS);
    await setFolderTaskId(attachmentsFolder.id, taskId);
  }

  // qouta
  const workspaceStorage = await getWorkspaceStorage(workspaceId);
  if (workspaceStorage) {
    const currentUsed = BigInt(workspaceStorage.storage_used);
    const limit = BigInt(workspaceStorage.storage_limit);
    if (currentUsed + BigInt(file.size) > limit) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.STORAGE_QUOTA_EXCEEDED_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
  }

  let finalName = file.originalname;
  let counter = 1;
  const ext = path.extname(file.originalname);
  const nameWithoutExt = path.basename(file.originalname, ext);

  while (
    await findFileByNameInFolder(workspaceId, finalName, attachmentsFolder.id, MODULES_FILES.TASKS)
  ) {
    finalName = `${nameWithoutExt} (${counter})${ext}`;
    counter++;
  }

  const keyPrefix = buildUserFolderStoragePrefix(userId, MODULES_FILES.TASKS, attachmentsFolder.id);
  const uploaded = await uploadFile(file, keyPrefix);

  const created = await createFile(
    finalName,
    workspaceId,
    file.mimetype,
    file.size,
    uploaded.key,
    MODULES_FILES.TASKS,
    task.case_id ?? null,
  );

  await createFileFolder(created.id, attachmentsFolder.id);
  await incrementWorkspaceStorage(workspaceId, file.size);

  // Get transcription
  const extractedText = await extractTextFromBuffer(file.buffer, file.mimetype);
  if (extractedText) {
    await saveTranscription(created.id, extractedText);
  }

  return created;
};
