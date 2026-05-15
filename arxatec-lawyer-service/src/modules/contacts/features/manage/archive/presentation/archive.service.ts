import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { findById, archiveContact } from '../data/archive.repository';

export async function archiveService(
  id: string,
  workspaceId: string,
): Promise<void> {
  const contact = await findById(id, workspaceId);

  if (!contact) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  await archiveContact(id);
}