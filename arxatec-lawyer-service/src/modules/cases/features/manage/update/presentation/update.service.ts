import { getCaseById, lawyerOwnsContact, updateCase } from '../data/update.repository';
import type { UpdateRequest } from '../domain/update.payload';
import { AppError } from '../../../../../../utils';
import {
  CASES_MANAGE_MESSAGES,
  CASES_SHARED_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';

export async function updateService(
  id: string,
  request: UpdateRequest,
  workspaceId: string,
): Promise<void> {
  const found = await getCaseById(id, workspaceId);

  if (!found) {
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  if (found.archived) {
    throw new AppError(CASES_SHARED_MESSAGES.CASE_ALREADY_ARCHIVED, HttpStatusCodes.CONFLICT.code);
  }

  let contactId: string | null | undefined;

  if (request.contact_id !== undefined) {
    if (request.contact_id === null) {
      contactId = null;
    } else {
      const contact = await lawyerOwnsContact(request.contact_id, workspaceId);

      if (!contact) {
        throw new AppError(CASES_MANAGE_MESSAGES.CONTACT_NOT_FOUND, HttpStatusCodes.FORBIDDEN.code);
      }

      contactId = request.contact_id;
    }
  }

  await updateCase(found.id, {
    title: request.title,
    description: request.description,
    category: request.category,
    urgency: request.urgency,
    status: request.status,
    reference_code: request.reference_code,
    contact_id: contactId,
  });
}