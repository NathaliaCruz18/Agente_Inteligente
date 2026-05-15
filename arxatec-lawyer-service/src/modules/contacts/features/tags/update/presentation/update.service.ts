import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  findOtherTagWithName,
  findTagById,
  getUpdatedTag,
  updateTagRow,
} from '../data/update.repository';
import type { UpdateTagBody, UpdateTagParams } from '../domain/update.payload';

export async function updateTagService(
  workspaceId: string,
  params: UpdateTagParams,
  body: UpdateTagBody,
) {
  const existing = await findTagById(workspaceId, params.tag_id);

  if (!existing) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_TAG_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const data: { name?: string; color?: string | null } = {};

  if (body.name !== undefined) {
    const name = body.name.trim();

    const duplicate = await findOtherTagWithName(workspaceId, params.tag_id, name);

    if (duplicate) {
      throw new AppError(
        CONTACTS_MESSAGES.CONTACT_TAG_DUPLICATE_NAME_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    }

    data.name = name;
  }

  if (body.color !== undefined) {
    data.color = body.color;
  }

  await updateTagRow(workspaceId, params.tag_id, data);

  const row = await getUpdatedTag(workspaceId, params.tag_id);

  if (!row) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_TAG_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return row;
}