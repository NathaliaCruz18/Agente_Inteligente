import { deleteFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import {
  decrementWorkspaceStorage,
  deleteFileRow,
  findTaskFileForDelete,
} from '../data/delete.repository';
import type { DeleteAttachmentRequest } from '../domain/delete.payload';

export const deleteAttachmentService = async (
  request: DeleteAttachmentRequest,
  workspaceId: string,
): Promise<void> => {
  const row = await findTaskFileForDelete(request.task_id, request.file_id, workspaceId);

  if (!row)
    throw new AppError(
      KANBAN_TASKS_MESSAGES.TASK_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  if (!row.folder.task) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.TASK_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  await deleteFile(row.file.key);
  await deleteFileRow(row.file.id);

  const size = row.file.size ?? 0;
  if (size > 0) await decrementWorkspaceStorage(workspaceId, size);
};
