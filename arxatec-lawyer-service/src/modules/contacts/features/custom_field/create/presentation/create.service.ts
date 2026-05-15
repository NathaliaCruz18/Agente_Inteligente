import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { findNonArchivedContactForWorkspace } from '../../shared/data/shared.repository';
import type { CreateCustomFieldBody, CreateCustomFieldParams } from '../domain/create.payload';
import {
  createCustomFieldRow,
  findCustomFieldByTitleForContact,
} from '../data/create.repository';

export async function createCustomFieldService(
  workspaceId: string,
  params: CreateCustomFieldParams,
  body: CreateCustomFieldBody,
): Promise<Awaited<ReturnType<typeof createCustomFieldRow>>> {
  const contact = await findNonArchivedContactForWorkspace(params.id, workspaceId);

  if (!contact) {
    throw new AppError(CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const title = body.title.trim();
  const existing = await findCustomFieldByTitleForContact(params.id, title);

  if (existing) {
    throw new AppError(
      CONTACTS_MESSAGES.CUSTOM_FIELD_DUPLICATE_TITLE_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  return createCustomFieldRow({
    contact_id: params.id,
    type: body.type,
    title,
    description: body.description ?? null,
    value: body.value ?? null,
  });
}