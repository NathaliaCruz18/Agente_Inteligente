import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
  permanentlyDeleteContact,
  findDeletableById,
} from '../data/delete.repository';
import type { DeleteRequest } from '../domain/delete.payload';

export async function deleteService(
  workspaceId: string,
  params: DeleteRequest,
): Promise<void> {
  const contact = await findDeletableById(params.id, workspaceId);

  if (!contact) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  await permanentlyDeleteContact(params.id);
}