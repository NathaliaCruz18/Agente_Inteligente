import { CASES_SHARED_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { createNote, findCaseById } from '../data/create.repository';
import { CreateRequest } from '../domain/create.payload';

export const createService = async (
  case_id: string,
  request: CreateRequest,
  workspace_id: string,
): Promise<void> => {
  const found = await findCaseById(case_id, workspace_id);
  if (!found)
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  await createNote(request, case_id);
};
