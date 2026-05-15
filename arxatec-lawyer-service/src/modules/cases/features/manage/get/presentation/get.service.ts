import { AppError } from '../../../../../../utils/errors';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { getCaseById } from '../data/get.repository';
import { Case } from '../../../../../../types';
import { CASES_SHARED_MESSAGES } from '../../../../../../constants';
import { mapCaseCreator } from '../../shared/map_case_creator';

export async function getService(id: string, workspaceId: string): Promise<Case> {
  const found = await getCaseById(id, workspaceId);

  if (!found)
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  return {
    id: found.id,
    title: found.title,
    description: found.description,
    category: found.category,
    status: found.status,
    urgency: found.urgency,
    archived: found.archived,
    created_at: found.created_at,
    reference_code: found.reference_code,
    contact_id: found.contact_id || null,
    folder_id: found.folders[0]?.id || null,
    lawyer_id: found.created_by_user_id || null,
    creator: mapCaseCreator(found.created_by?.user),
  };
}
