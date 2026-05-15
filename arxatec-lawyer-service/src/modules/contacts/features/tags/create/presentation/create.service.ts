import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CreateTagBody } from '../domain/create.payload';
import { createTagRow, findTagByNameInsensitive } from '../data/create.repository';

export async function createTagService(workspaceId: string, body: CreateTagBody) {
  const name = body.name.trim();
  const existing = await findTagByNameInsensitive(workspaceId, name);
  if (existing) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_TAG_DUPLICATE_NAME_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  return createTagRow(workspaceId, name, body.color);
}
