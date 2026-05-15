import { deleteFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { decrementWorkspaceStorage, deleteFileRow, findExpenseFileForDelete } from '../data/delete.repository';
import type { DeleteExpenseFileRequest } from '../domain/delete.schema';

export const deleteExpenseFileService = async (
  request: DeleteExpenseFileRequest,
  workspaceId: string,
): Promise<void> => {
  const file = await findExpenseFileForDelete(request.expense_id, request.file_id, workspaceId);

  if (!file)
    throw new AppError(
      FINANCES_MESSAGES.EXPENSE_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  await deleteFile(file.key);
  await deleteFileRow(file.id);

  const size = file.size ?? 0;
  if (size > 0) await decrementWorkspaceStorage(workspaceId, size);
};
