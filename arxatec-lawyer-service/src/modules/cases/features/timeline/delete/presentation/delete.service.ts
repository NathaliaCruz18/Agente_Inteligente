import { AppError } from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DeletePayload } from '../domain/delete.payload';
import { deleteCaseTimeline, validateCaseBelongsToWorkspace } from '../data/delete.repository';

export async function deleteService(payload: DeletePayload, workspace_id: string): Promise<void> {
  const exists_case = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!exists_case) {
    throw new AppError(CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const deleted = await deleteCaseTimeline(payload.case_timeline_id, payload.case_id, workspace_id);

  if (deleted === 0) {
    throw new AppError(CASE_TIMELINE_MESSAGES.TIMELINE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }
}
