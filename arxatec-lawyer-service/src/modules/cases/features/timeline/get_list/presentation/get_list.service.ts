import { AppError, Pagination } from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseTimelineListResponse, GetListPayload } from '../domain/get_list.payload';
import {
  countCaseTimeline,
  findCaseTimeline,
  getFileNamesByIds,
} from '../data/get_list.repository';
import { resolveCaseId } from '../../../../shared/data/shared.repository';

export async function getListService(
  payload: GetListPayload,
  workspace_id: string,
): Promise<CaseTimelineListResponse> {
  const caseId = await resolveCaseId(payload.case_id, workspace_id);
  if (!caseId) {
    throw new AppError(CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const { page, limit, skip } = Pagination.getPaginationParams(payload);

  const [total, rows] = await Promise.all([
    countCaseTimeline(caseId, workspace_id),
    findCaseTimeline(caseId, workspace_id, skip, limit),
  ]);

  const file_ids = [
    ...new Set(rows.map((r) => r.file_id).filter((id): id is string => id != null)),
  ];
  const fileNamesById = await getFileNamesByIds(file_ids);

  const pagination = Pagination.buildPaginationMeta(total, page, limit);

  return {
    timeline: rows.map((row) => ({
      ...row,
      file_name: row.file_id ? (fileNamesById.get(row.file_id) ?? '') : '',
    })),
    pagination,
  };
}
