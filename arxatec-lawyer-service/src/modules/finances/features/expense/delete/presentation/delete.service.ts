import { deleteFile } from '../../../../../../infrastructure';
import { DeleteParamsRequest } from '../domain/delete.payload';
import {
  findExpenseAttachedFiles,
  findExpenseAttachmentFolderIds,
  findExpenseById,
  deleteExpense,
  deleteFolderById,
} from '../data/delete.repository';
import {
  decrementWorkspaceStorage,
  deleteFileRow,
} from '../../../expense_files/delete/data/delete.repository';
import { AppError } from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function deleteService(
  params: DeleteParamsRequest,
  userId: string,
  workspaceId: string,
) {
  const expense = await findExpenseById(params.id, workspaceId);
  if (!expense)
    throw new AppError(FINANCES_MESSAGES.EXPENSE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  if (expense.created_by_user_id !== userId)
    throw new AppError(FINANCES_MESSAGES.EXPENSE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  const attachmentFolderIds = await findExpenseAttachmentFolderIds(params.id, workspaceId);
  const attachments = await findExpenseAttachedFiles(params.id, workspaceId);
  for (const row of attachments) {
    await deleteFile(row.file.key);
    await deleteFileRow(row.file.id);
    const size = row.file.size ?? 0;
    if (size > 0) await decrementWorkspaceStorage(workspaceId, size);
  }

  for (const folderId of attachmentFolderIds) {
    await deleteFolderById(folderId);
  }

  await deleteExpense(params.id);
}
