import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { deleteSpaceById } from '../data/delete.repository';
import { DeleteRequest } from '../domain/delete.payload';

export async function deleteService(request: DeleteRequest, workspaceId: string) {
  const result = await deleteSpaceById(workspaceId, request.id);

  if (result.count === 0)
    throw new AppError(KANBAN_SPACES_MESSAGES.SPACE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
}
