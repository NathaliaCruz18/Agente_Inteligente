import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { UpdateCustomFieldBody, UpdateCustomFieldParams } from '../domain/update.payload';
import {
  findCustomFieldByTitleExcludingId,
  findCustomFieldInWorkspace,
  updateCustomFieldRow,
} from '../data/update.repository';

export async function updateCustomFieldService(
  workspaceId: string,
  params: UpdateCustomFieldParams,
  body: UpdateCustomFieldBody,
): Promise<Awaited<ReturnType<typeof updateCustomFieldRow>>> {
  const field = await findCustomFieldInWorkspace(params.field_id, params.id, workspaceId);

  if (!field) {
    throw new AppError(
      CONTACTS_MESSAGES.CUSTOM_FIELD_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const title = body.title.trim();
  const duplicate = await findCustomFieldByTitleExcludingId(params.id, title, params.field_id);

  if (duplicate) {
    throw new AppError(
      CONTACTS_MESSAGES.CUSTOM_FIELD_DUPLICATE_TITLE_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  return updateCustomFieldRow(params.field_id, {
    type: body.type,
    title,
    description: body.description ?? null,
    value: body.value,
  });
}