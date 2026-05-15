import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DeletePayload } from '../domain/delete.payload';
import { deleteCaseEntityById, validateCaseBelongsToWorkspace } from '../data/delete.repository';

export async function deleteService(payload: DeletePayload, workspace_id: string): Promise<void> {
  const case_exists = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!case_exists) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const deleted_count = await deleteCaseEntityById(payload.entity_id, payload.case_id, workspace_id);
  if (deleted_count === 0) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }
}
