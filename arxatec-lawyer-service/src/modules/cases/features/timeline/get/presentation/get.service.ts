import { AppError } from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { GetPayload } from '../domain/get.payload';
import type { CaseTimeline } from '../../../../../../types';
import { findCaseTimelineById, validateCaseBelongsToWorkspace } from '../data/get.repository';

export async function getService(payload: GetPayload, workspace_id: string): Promise<CaseTimeline> {
  const exists = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!exists) {
    throw new AppError(CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const row = await findCaseTimelineById(payload.case_id, workspace_id, payload.case_timeline_id);
  if (!row) {
    throw new AppError(CASE_TIMELINE_MESSAGES.TIMELINE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  return row;
}
