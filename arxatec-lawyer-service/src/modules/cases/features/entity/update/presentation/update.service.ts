import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { UpdatePayload } from '../domain/update.payload';
import {
  updateCaseEntityForWorkspaceAndCase,
  validateCaseBelongsToWorkspace,
  validateCaseEntityExists,
  validateCaseEntityNameExists,
  validateFilesBelongToCase,
} from '../data/update.repository';
import { normalizeReferences } from '../utils';
import { UpdateCaseEntityRepositoryInput } from '../domain/update.types';

export async function updateService(payload: UpdatePayload, workspace_id: string): Promise<void> {
  const case_exists = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!case_exists) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const entity_exists = await validateCaseEntityExists(
    payload.entity_id,
    payload.case_id,
    workspace_id,
  );
  if (!entity_exists) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  if (payload.name !== undefined) {
    const name_exists = await validateCaseEntityNameExists(
      payload.name.trim(),
      payload.case_id,
      workspace_id,
      payload.entity_id,
    );

    if (name_exists) {
      throw new AppError(
        CASE_ENTITY_MESSAGES.CASE_ENTITY_NAME_ALREADY_EXISTS,
        HttpStatusCodes.CONFLICT.code,
      );
    }
  }

  const data_to_update: UpdateCaseEntityRepositoryInput = {};

  if (payload.name !== undefined) data_to_update.name = payload.name.trim();
  if (payload.description !== undefined) data_to_update.description = payload.description.trim();
  if (payload.alias !== undefined) data_to_update.alias = payload.alias.map((a) => a.trim());
  if (payload.rol !== undefined) data_to_update.rol = payload.rol;

  if (payload.references !== undefined) {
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

    data_to_update.reference_file_ids = reference_file_ids;
    data_to_update.reference_pages = reference_pages;
  }

  const updated = await updateCaseEntityForWorkspaceAndCase(
    payload.entity_id,
    workspace_id,
    payload.case_id,
    data_to_update,
  );

  if (updated === 0) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }
}
