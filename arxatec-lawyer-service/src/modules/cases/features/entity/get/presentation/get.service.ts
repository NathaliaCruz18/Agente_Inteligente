import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { GetPayload } from '../domain/get.payload';
import type { CaseEntityWithReferences } from '../../../../../../types';
import { getCaseEntityById, validateCaseBelongsToWorkspace } from '../data/get.repository';
import { toEntityWithReferences } from '../utils';

export async function getService(
  payload: GetPayload,
  workspace_id: string,
): Promise<CaseEntityWithReferences> {
  const [case_exists, entity] = await Promise.all([
    validateCaseBelongsToWorkspace(payload.case_id, workspace_id),
    getCaseEntityById(payload.entity_id, payload.case_id, workspace_id),
  ]);

  if (!case_exists) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  if (!entity) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  return toEntityWithReferences(entity);
}
