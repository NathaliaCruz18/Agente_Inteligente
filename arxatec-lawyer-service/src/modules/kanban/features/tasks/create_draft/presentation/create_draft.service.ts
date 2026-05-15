import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import type { CreateDraftBody } from '../domain/create_draft.schema';
import {
  countRootTasksByColumnId,
  findFirstColumnInSpace,
  findSpaceInWorkspace,
  persistDraftTaskWithAttachmentsFolder,
} from '../data/create_draft.repository';
import { buildTaskAttachmentsFolderName } from '../../utils/task_folder_name';

export type CreateDraftResult = { task_id: string; folder_id: string };

export async function createDraftService(
  body: CreateDraftBody,
  workspace_id: string,
): Promise<CreateDraftResult> {
  const space = await findSpaceInWorkspace(body.space_id, workspace_id);
  if (!space) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.SPACE_NOT_FOUND_IN_WORKSPACE_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const column = await findFirstColumnInSpace(body.space_id, workspace_id);
  if (!column) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.NO_COLUMNS_IN_SPACE_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const tasksRootCount = await countRootTasksByColumnId(column.id);
  const nextPosition = tasksRootCount + 1;
  const prismaModule = toPrismaModuleFile(MODULES_FILES.TASKS);

  return persistDraftTaskWithAttachmentsFolder({
    workspace_id,
    column_id: column.id,
    position: nextPosition,
    module: prismaModule,
    buildAttachmentsFolderName: () =>
      buildTaskAttachmentsFolderName({
        taskTitle: '',
        columnTitle: column.title,
        spaceTitle: space.name,
      }),
  });
}
