import { deleteFile } from '../../../../../../infrastructure';
import { DeleteParamsRequest } from '../domain/delete.payload';
import {
  findIncomeAttachedFiles,
  findIncomeAttachmentFolderIds,
  findIncomeById,
  deleteIncome,
  deleteFolderById,
} from '../data/delete.repository';
import {
  decrementWorkspaceStorage,
  deleteFileRow,
} from '../../../income_files/delete/data/delete.repository';
import { AppError } from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function deleteService(params: DeleteParamsRequest, workspaceId: string) {
  const income = await findIncomeById(params.id, workspaceId);
  if (!income)
    throw new AppError(FINANCES_MESSAGES.INCOME_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  const attachmentFolderIds = await findIncomeAttachmentFolderIds(params.id, workspaceId);
  const attachments = await findIncomeAttachedFiles(params.id, workspaceId);
  for (const row of attachments) {
    await deleteFile(row.file.key);
    await deleteFileRow(row.file.id);
    const size = row.file.size ?? 0;
    if (size > 0) await decrementWorkspaceStorage(workspaceId, size);
  }

  for (const folderId of attachmentFolderIds) {
    await deleteFolderById(folderId);
  }

  await deleteIncome(params.id);
}
