import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import type { TaskTagBasic } from '../../../../../../types';
import type { GetPayload } from '../domain/get.payload';
import { findSpaceById, findTagById } from '../data/get.repository';

export async function getService(payload: GetPayload, workspaceId: string): Promise<TaskTagBasic> {
  const space = await findSpaceById(payload.space_id, workspaceId);
  if (!space) {
    throw new AppError(KANBAN_TAGS_MESSAGES.SPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const tag = await findTagById(payload.tag_id, payload.space_id);
  if (!tag) {
    throw new AppError(KANBAN_TAGS_MESSAGES.TAG_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  return tag;
}
