import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import type { UpdatePayload } from '../domain/update.payload';
import {
  findSpaceById,
  findTagById,
  updateTag,
  validateTagNameExists,
} from '../data/update.repository';

export async function updateService(
  payload: UpdatePayload,
  tagId: string,
  spaceId: string,
  workspaceId: string,
) {
  const space = await findSpaceById(spaceId, workspaceId);
  if (!space)
    throw new AppError(KANBAN_TAGS_MESSAGES.SPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  const tag = await findTagById(tagId, spaceId);
  if (!tag) {
    throw new AppError(KANBAN_TAGS_MESSAGES.TAG_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const patch: { name?: string; color?: typeof tag.color } = {};

  if (typeof payload.name !== 'undefined') {
    const name = payload.name;
    const exists = await validateTagNameExists(name, spaceId, tagId);
    if (exists)
      throw new AppError(
        KANBAN_TAGS_MESSAGES.TAG_ALREADY_EXISTS_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    patch.name = name;
  }

  if (typeof payload.color !== 'undefined') {
    patch.color = payload.color;
  }

  await updateTag(tagId, spaceId, patch);
}
