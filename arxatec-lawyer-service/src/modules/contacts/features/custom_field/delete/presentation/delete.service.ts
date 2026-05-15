import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DeleteCustomFieldParams } from '../domain/delete.payload';
import {
  deleteCustomFieldById,
  findCustomFieldInWorkspace,
} from '../data/delete.repository';

export async function deleteCustomFieldService(
  workspaceId: string,
  params: DeleteCustomFieldParams,
): Promise<void> {
  const field = await findCustomFieldInWorkspace(
    params.field_id,
    params.id,
    workspaceId,
  );

  if (!field) {
    throw new AppError(
      CONTACTS_MESSAGES.CUSTOM_FIELD_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  await deleteCustomFieldById(params.field_id);
}