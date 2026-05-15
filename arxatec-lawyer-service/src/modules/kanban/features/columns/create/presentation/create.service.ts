import { createColumn } from '../data/create.repository';
import { CreateRequest } from '../domain/create.payload';
import { AppError } from '../../../../../../utils';
import { KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { HttpStatusCodes } from '../../../../../../constants';
import { getSpaceById } from '../../shared/data';

export async function createService(
  space_id: string,
  request: CreateRequest,
  workspace_id: string,
) {
  const space = await getSpaceById(space_id, workspace_id);
  if (!space)
    throw new AppError(KANBAN_SPACES_MESSAGES.SPACE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  await createColumn({
    title: request.title,
    space_id: space_id,
  });
}
