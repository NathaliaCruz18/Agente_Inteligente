import { archiveCase, findCase } from '../data/archive.repository';
import { AppError } from '../../../../../../utils/errors';
import {
  CASES_MANAGE_MESSAGES,
  CASES_SHARED_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';

export async function archiveService(
  id: string,
  userId: string,
  workspaceId: string,
): Promise<void> {
  const caseData = await findCase(id, workspaceId);

  if (!caseData) {
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  if (caseData.archived) {
    throw new AppError(CASES_SHARED_MESSAGES.CASE_ALREADY_ARCHIVED, HttpStatusCodes.CONFLICT.code);
  }

  if (caseData.created_by_user_id !== userId) {
    throw new AppError(
      CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_UPDATE,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  await archiveCase(caseData.id);
}