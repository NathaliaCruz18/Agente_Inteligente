import { AppError, parseDateAsUserTimezoneUtc } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import type { CreatePayload } from '../domain/create.payload';
import {
  createTask,
  createTaskAttachmentsRootFolder,
  linkFolderToTask,
  findTaskAttachmentsRootFolder,
  findColumnById,
  getTaskByIdInColumn,
  countChildrenByParentId,
  validateCaseBelongsToWorkspace,
  validateUserIsWorkspaceMember,
  countValidTagsInSpace,
  findTimezoneByUserId,
} from '../data/create.repository';
import { uniqueIds } from '../utils';

export async function createService(
  payload: CreatePayload,
  workspace_id: string,
  userId: string,
): Promise<string> {
  const prefs = await findTimezoneByUserId(userId);
  const timezone = prefs?.timezone;

  const parseTaskDate = (date: Date | null | undefined): Date | null | undefined => {
    if (date === undefined) return undefined;
    if (date === null) return null;

    const datePart = date.toISOString().slice(0, 10);
    return parseDateAsUserTimezoneUtc(`${datePart}T00:00:00`, timezone);
  };

  const column = await findColumnById(payload.column_id, workspace_id);
  if (!column)
    throw new AppError(
      KANBAN_TASKS_MESSAGES.COLUMN_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  if (payload.case_id) {
    const caseOk = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
    if (!caseOk) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.CASE_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
  }

  const assignedToUserId = payload.assigned_to_user_id ?? null;
  if (assignedToUserId) {
    const isMember = await validateUserIsWorkspaceMember(assignedToUserId, workspace_id);
    if (!isMember)
      throw new AppError(
        KANBAN_TASKS_MESSAGES.ASSIGNED_TO_USER_NOT_WORKSPACE_MEMBER_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
  }

  const parentId = payload.parent_id ?? null;

  if (parentId) {
    const parent = await getTaskByIdInColumn(parentId, payload.column_id);
    if (!parent || parent.parent_id !== null) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.PARENT_TASK_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
  }

  const tag_ids = uniqueIds(Array.isArray(payload.tag_ids) ? payload.tag_ids : []);

  if (tag_ids.length > 0) {
    const validCount = await countValidTagsInSpace(tag_ids, column.space_id);
    if (validCount !== tag_ids.length)
      throw new AppError(
        KANBAN_TASKS_MESSAGES.INVALID_TAGS_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
  }

  const siblingsLen = parentId ? await countChildrenByParentId(parentId) : column.tasks.length;

  const data = {
    title: payload.title,
    description: payload.description ?? null,
    start_date: parseTaskDate(payload.start_date) ?? null,
    due_date: parseTaskDate(payload.due_date) ?? null,
    column_id: payload.column_id,
    case_id: payload.case_id ?? null,
    parent_id: parentId,
    assigned_to_user_id: assignedToUserId,
    tag_ids,
    priority: payload.priority,
  };

  const createdTask = await createTask(data, siblingsLen);

  const tasksModule = toPrismaModuleFile(MODULES_FILES.TASKS);
  const nameFolder = `${data.title} - ${createdTask.id}`;

  let folderId =
    (await findTaskAttachmentsRootFolder(workspace_id, nameFolder, tasksModule))?.id ?? null;

  if (!folderId) {
    try {
      const created = await createTaskAttachmentsRootFolder(workspace_id, nameFolder, tasksModule);
      folderId = created.id;
    } catch {
      const again = await findTaskAttachmentsRootFolder(workspace_id, nameFolder, tasksModule);
      folderId = again?.id ?? null;
      if (!folderId) {
        throw new Error('TASK_ATTACHMENTS_FOLDER_CREATE_FAILED');
      }
    }
  }

  await linkFolderToTask(folderId, createdTask.id);

  return createdTask.id;
}
