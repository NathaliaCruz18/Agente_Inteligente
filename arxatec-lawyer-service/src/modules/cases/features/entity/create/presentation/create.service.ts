import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CreatePayload } from '../domain/create.payload';
import {
  createCaseEntity,
  validateCaseBelongsToWorkspace,
  validateCaseEntityName,
  validateFilesBelongToCase,
} from '../data/create.repository';
import { normalizeReferences } from '../utils';

export async function createService(payload: CreatePayload, workspace_id: string): Promise<void> {
  const exists_case = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!exists_case) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const exists_entity = await validateCaseEntityName(payload.name, payload.case_id, workspace_id);
  if (exists_entity) {
    throw new AppError(
      CASE_ENTITY_MESSAGES.CASE_ENTITY_NAME_ALREADY_EXISTS,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  const { reference_file_ids, reference_pages } = normalizeReferences(payload);

  const files_ok = await validateFilesBelongToCase(
    reference_file_ids,
    payload.case_id,
    workspace_id,
  );
  if (!files_ok) {
    throw new AppError(
      CASE_ENTITY_MESSAGES.REFERENCE_FILE_NOT_FOUND,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const input = {
    case_id: payload.case_id,
    name: payload.name,
    description: payload.description,
    alias: payload.alias ?? [],
    rol: payload.rol,
    reference_file_ids,
    reference_pages,
  };

  await createCaseEntity(input, workspace_id);
}
