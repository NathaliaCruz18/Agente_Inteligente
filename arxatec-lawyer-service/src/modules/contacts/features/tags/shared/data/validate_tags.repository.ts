import prisma from '../../../../../../config/prisma_client';
import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function countTagsInWorkspace(workspaceId: string, tagIds: string[]) {
  if (tagIds.length === 0) return 0;
  return prisma.contact_tags.count({
    where: { workspace_id: workspaceId, id: { in: tagIds } },
  });
}

export async function assertContactTagIdsForWorkspace(workspaceId: string, tagIds: string[]) {
  if (tagIds.length === 0) return;
  const count = await countTagsInWorkspace(workspaceId, tagIds);
  if (count !== tagIds.length) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_TAGS_INVALID_IDS_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }
}
