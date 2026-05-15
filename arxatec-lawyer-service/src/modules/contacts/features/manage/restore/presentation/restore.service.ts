import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { findById, restoreContact } from '../data/restore.repository';
import type { RestoreRequest } from '../domain/restore.payload';

export async function restoreService(
  workspaceId: string,
  params: RestoreRequest,
): Promise<void> {
  const contact = await findById(params.id, workspaceId);

  if (!contact) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (!contact.archived) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_NOT_ARCHIVED,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  await restoreContact(params.id);
}