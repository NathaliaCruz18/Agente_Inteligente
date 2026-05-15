import { deleteFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

import type { DeletePayload } from '../domain/delete.payload';
import { getDescendantIds } from '../../update/data/update.repository';
import {
  collectFolderSubtreeIds,
  deleteFolderById,
  deleteTaskByIdInWorkspace,
  deleteTaskMessagesForTaskIds,
  findFilesInFolderIds,
  findTaskForDeletion,
  findTaskRootFolderIds,
} from '../data/delete.repository';
import {
  decrementWorkspaceStorage,
  deleteFileRow,
} from '../../../task_files/delete/data/delete.repository';

export async function deleteService(payload: DeletePayload, workspace_id: string): Promise<void> {
  const task = await findTaskForDeletion(payload.id, workspace_id);

  if (!task) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_OR_UNAUTHORIZED,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const descendants = await getDescendantIds(task.id, workspace_id);
  const taskIdsToPurge = [task.id, ...descendants];

  const rootFolderIds = await findTaskRootFolderIds(taskIdsToPurge, workspace_id);
  const folderIdSet = new Set<string>();
  for (const rootId of rootFolderIds) {
    const subtree = await collectFolderSubtreeIds(rootId);
    for (const id of subtree) folderIdSet.add(id);
  }
  const allFolderIds = Array.from(folderIdSet);

  const fileRows = await findFilesInFolderIds(allFolderIds);
  const seenFileIds = new Set<string>();
  for (const file of fileRows) {
    if (seenFileIds.has(file.id)) continue;
    seenFileIds.add(file.id);
    await deleteFile(file.key);
    await deleteFileRow(file.id);
    const size = file.size ?? 0;
    if (size > 0) await decrementWorkspaceStorage(workspace_id, size);
  }

  await deleteTaskMessagesForTaskIds(taskIdsToPurge);

  for (const folderId of rootFolderIds) {
    await deleteFolderById(folderId);
  }

  const deleted_count = await deleteTaskByIdInWorkspace(payload.id, workspace_id);

  if (deleted_count === 0) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_OR_UNAUTHORIZED,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }
}
