import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import type { DeletePayload } from '../domain/delete.payload';
import { deleteTag, findSpaceById, tagExists } from '../data/delete.repository';

export async function deleteService(payload: DeletePayload, workspaceId: string): Promise<void> {
  const space = await findSpaceById(payload.space_id, workspaceId);
  if (!space) {
    throw new AppError(KANBAN_TAGS_MESSAGES.SPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const exists = await tagExists(payload.tag_id, payload.space_id);
  if (!exists) {
    throw new AppError(KANBAN_TAGS_MESSAGES.TAG_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  await deleteTag(payload.tag_id);
}
