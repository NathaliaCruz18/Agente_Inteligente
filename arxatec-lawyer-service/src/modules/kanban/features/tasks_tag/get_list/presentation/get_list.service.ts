import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import { findTags, validateSpaceBelongsToWorkspace } from '../data/get_list.repository';

export async function getListService(spaceId: string, workspaceId: string) {
  const exists = await validateSpaceBelongsToWorkspace(spaceId, workspaceId);
  if (!exists)
    throw new AppError(KANBAN_TAGS_MESSAGES.SPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  const tags = findTags(spaceId);

  return tags;
}
