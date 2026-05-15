import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { findSpaceById, updateSpace } from '../data/update.repository';
import { UpdateRequest } from '../domain/update.payload';

export async function updateService(id: string, request: UpdateRequest, workspaceId: string) {
  const current = await findSpaceById(id, workspaceId);
  if (!current)
    throw new AppError(KANBAN_SPACES_MESSAGES.SPACE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  if (request.name || request.icon) {
    await updateSpace({
      id: current.id,
      workspace_id: workspaceId,
      name: request.name,
      icon: request.icon,
    });
  }
}
