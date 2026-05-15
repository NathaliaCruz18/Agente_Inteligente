import { AppError, Pagination } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseEntityGetListResponse, GetListPayload } from '../domain/get_list.payload';
import {
  countCaseEntities,
  findCaseEntities,
  getFileNamesByIds,
} from '../data/get_list.repository';
import { mapEntityWithReferences } from '../utils';
import { resolveCaseId } from '../../../../shared/data/shared.repository';

export async function getListService(
  payload: GetListPayload,
  workspace_id: string,
): Promise<CaseEntityGetListResponse> {
  const caseId = await resolveCaseId(payload.case_id, workspace_id);
  if (!caseId) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const { page, limit, skip } = Pagination.getPaginationParams(payload);

  const filters = {
    search: payload.search,
  };

  const [total, rawEntities] = await Promise.all([
    countCaseEntities(caseId, workspace_id, filters),
    findCaseEntities(caseId, workspace_id, skip, limit, filters),
  ]);

  const allFileIds = rawEntities.flatMap((e) => e.reference_file_ids);
  const fileNamesById = await getFileNamesByIds(allFileIds);

  const entities = rawEntities.map((entity) => mapEntityWithReferences(entity, fileNamesById));
  const pagination = Pagination.buildPaginationMeta(total, page, limit);

  return { entities, pagination };
}
