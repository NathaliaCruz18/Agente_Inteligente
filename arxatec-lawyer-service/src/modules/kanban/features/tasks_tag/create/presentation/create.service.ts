import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import type { CreatePayload } from '../domain/create.payload';
import { createTag, findSpaceById, validateTagNameExists } from '../data/create.repository';

export async function createService(
  payload: CreatePayload,
  spaceId: string,
  workspaceId: string,
): Promise<void> {
  const space = await findSpaceById(spaceId, workspaceId);
  if (!space) {
    throw new AppError(KANBAN_TAGS_MESSAGES.SPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const exists = await validateTagNameExists(payload.name, spaceId);
  if (exists) {
    throw new AppError(
      KANBAN_TAGS_MESSAGES.TAG_ALREADY_EXISTS_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  await createTag(spaceId, payload.name, payload.color);
}
