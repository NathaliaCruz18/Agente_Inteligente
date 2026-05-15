import crypto from 'crypto';

import { CreateRequest } from '../domain/create.payload';
import { AppError, assertCasesLimit } from '../../../../../../utils';
import {
  CASES_MANAGE_MESSAGES,
  HttpStatusCodes,
  WORKSPACES_MESSAGES,
} from '../../../../../../constants';
import { CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import {
  createCase,
  createFolder,
  findContactByIdForLawyer,
  getWorkspaceCaseCapacity,
  linkFilesToCase,
  linkFilesToFolder,
} from '../data/create.repository';

export async function createService(
  createRequest: CreateRequest,
  userId: string,
  workspaceId: string,
): Promise<Awaited<ReturnType<typeof createCase>>> {
  const capacity = await getWorkspaceCaseCapacity(workspaceId);

  if (!capacity?.subscription?.plan) {
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_PLAN_NOT_FOUND,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  assertCasesLimit({
    currentCases: capacity._count.cases,
    casesLimit: capacity.subscription.plan.cases_limit,
  });

  let contactId: string | undefined;

  if (createRequest.contact_id) {
    const found = await findContactByIdForLawyer(createRequest.contact_id, workspaceId);

    if (!found) {
      throw new AppError(
        CASES_MANAGE_MESSAGES.CONTACT_NOT_FOUND,
        HttpStatusCodes.FORBIDDEN.code,
      );
    }

    contactId = found.id;
  }

  const referenceCode = createRequest.reference_code ?? crypto.randomUUID();

  const caseCreated = await createCase({
    title: createRequest.title,
    description: createRequest.description,
    category: createRequest.category,
    urgency: createRequest.urgency ?? CASE_URGENCY.MEDIUM,
    status: createRequest.status ?? CASE_STATUS.IN_PROGRESS,
    user_id: userId,
    workspace_id: workspaceId,
    contact: contactId,
    reference_code: referenceCode,
  });

  const caseTitle = `${createRequest.title} - ${referenceCode} - ${caseCreated.id}`;

  const folder = await createFolder(workspaceId, caseCreated.id, caseTitle);

  if (createRequest.file_ids && createRequest.file_ids.length > 0) {
    await Promise.all([
      linkFilesToCase(caseCreated.id, createRequest.file_ids, workspaceId),
      linkFilesToFolder(folder.id, createRequest.file_ids),
    ]);
  }

  return caseCreated;
}