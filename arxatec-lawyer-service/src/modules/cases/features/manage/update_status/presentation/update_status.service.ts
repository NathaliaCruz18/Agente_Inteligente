import { AppError } from '../../../../../../utils';
import {
  HttpStatusCodes,
  CASES_MANAGE_MESSAGES,
  CASES_SHARED_MESSAGES,
} from '../../../../../../constants';
import { findCaseById, updateStatus } from '../data/update_status.repository';
import { UpdateStatusRequest } from '../domain/update_status.payload';

export async function updateStatusService(
  caseId: string,
  payload: UpdateStatusRequest,
  userId: string,
  workspaceId: string,
) {
  const found = await findCaseById(caseId, workspaceId);
  if (!found) {
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  if (found.created_by_user_id !== userId) {
    throw new AppError(
      CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_UPDATE,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  await updateStatus({
    caseId,
    newStatus: payload.status,
  });
}
