import { deleteFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { decrementWorkspaceStorage, deleteFileRow, findIncomeFileForDelete } from '../data/delete.repository';
import type { DeleteIncomeFileRequest } from '../domain/delete.schema';

export const deleteIncomeFileService = async (
  request: DeleteIncomeFileRequest,
  workspaceId: string,
): Promise<void> => {
  const file = await findIncomeFileForDelete(request.income_id, request.file_id, workspaceId);

  if (!file)
    throw new AppError(
      FINANCES_MESSAGES.INCOME_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  await deleteFile(file.key);
  await deleteFileRow(file.id);

  const size = file.size ?? 0;
  if (size > 0) await decrementWorkspaceStorage(workspaceId, size);
};
