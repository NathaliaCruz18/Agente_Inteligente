import { deleteFile } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DeleteDraftParams } from '../domain/delete_draft.schema';
import {
  decrementWorkspaceStorage,
  deleteContactById,
  deleteFileRow,
  findContactAttachmentFiles,
  findDraftContact,
} from '../data/delete_draft.repository';

export async function deleteDraftService(
  params: DeleteDraftParams,
  workspace_id: string,
): Promise<void> {
  const contact = await findDraftContact(params.id, workspace_id);

  if (!contact) {
    throw new AppError(
      CONTACTS_MESSAGES.CONTACT_DRAFT_NOT_FOUND_OR_NOT_DRAFT,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const attachments = await findContactAttachmentFiles(params.id, workspace_id);

  for (const row of attachments) {
    await deleteFile(row.file.key);
    await deleteFileRow(row.file.id);

    const size = row.file.size ?? 0;

    if (size > 0) {
      await decrementWorkspaceStorage(workspace_id, size);
    }
  }

  await deleteContactById(params.id);
}