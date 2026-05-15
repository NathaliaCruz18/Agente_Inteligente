// @ts-ignore
import type { Express } from 'express';
import path from 'path';
import { buildUserFolderStoragePrefix, uploadFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { MODULES_FILES } from '../../../../../../types';
import {
  createFile,
  createFileFolder,
  findFileByNameInFolder,
  findExpenseForAttachments,
  findFolderByExpenseId,
  getOrCreateFolder,
  setFolderExpenseId,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
  saveTranscription,
} from '../data/upload.repository';
import { extractTextFromBuffer } from '../../../../../documents/shared/domain/text_extractor.service';

export const uploadExpenseFileService = async (
  file: Express.Multer.File,
  userId: string,
  workspaceId: string,
  expenseId: string,
) => {
  const expense = await findExpenseForAttachments(expenseId, workspaceId);

  if (!expense)
    throw new AppError(FINANCES_MESSAGES.EXPENSE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  let attachmentsFolder = await findFolderByExpenseId(expenseId, workspaceId);

  if (!attachmentsFolder) {
    const nameFolder = `Gasto - ${expense.id}`;
    attachmentsFolder = await getOrCreateFolder(workspaceId, nameFolder, null, MODULES_FILES.FINANCES);
    await setFolderExpenseId(attachmentsFolder.id, expenseId);
  }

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
    await findFileByNameInFolder(workspaceId, finalName, attachmentsFolder.id, MODULES_FILES.FINANCES)
  ) {
    finalName = `${nameWithoutExt} (${counter})${ext}`;
    counter++;
  }

  const keyPrefix = buildUserFolderStoragePrefix(userId, MODULES_FILES.FINANCES, attachmentsFolder.id);
  const uploaded = await uploadFile(file, keyPrefix);

  const created = await createFile(
    finalName,
    workspaceId,
    file.mimetype,
    file.size,
    uploaded.key,
    MODULES_FILES.FINANCES,
    expense.case_id ?? null,
  );

  await createFileFolder(created.id, attachmentsFolder.id);
  await incrementWorkspaceStorage(workspaceId, file.size);

  const extractedText = await extractTextFromBuffer(file.buffer, file.mimetype);
  if (extractedText) {
    await saveTranscription(created.id, extractedText);
  }
};
