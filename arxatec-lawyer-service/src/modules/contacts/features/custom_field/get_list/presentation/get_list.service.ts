import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { GetListCustomFieldsResponse } from '../domain/get_list.payload';
import { listCustomFieldsByContact } from '../data/get_list.repository';
import { findNonArchivedContactForWorkspace } from '../../shared/data/shared.repository';

export async function getListCustomFieldsService(
  workspaceId: string,
  contactId: string,
): Promise<GetListCustomFieldsResponse> {
  const contact = await findNonArchivedContactForWorkspace(contactId, workspaceId);

  if (!contact) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const rows = await listCustomFieldsByContact(contactId, workspaceId);

  return {
    custom_fields: rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      description: row.description,
      value: row.value,
      created_at: row.created_at,
    })),
  };
}