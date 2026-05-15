import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DeleteTagParams } from '../domain/delete.payload';
import { deleteTag } from '../data/delete.repository';

export async function deleteTagService(workspaceId: string, params: DeleteTagParams) {
  const result = await deleteTag(workspaceId, params.tag_id);
  if (result.count === 0) {
    throw new AppError(CONTACTS_MESSAGES.CONTACT_TAG_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }
}
