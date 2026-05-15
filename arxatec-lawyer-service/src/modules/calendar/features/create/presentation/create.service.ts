import { CALENDAR_MESSAGES } from '../../../../../constants';
import { HttpStatusCodes } from '../../../../../constants/http_status_codes';
import { AuthUser, RequestWorkspace } from '../../../../../types';
import { AppError } from '../../../../../utils';
import { parseDateAsUserTimezoneUtc } from '../../../../../utils/date';
import {
  createCalendarEvent,
  findCaseById,
  findTimezoneByUserId,
} from '../data/create.repository';
import { CreateRequest } from '../domain/create.payload';

export async function createService(
  request: CreateRequest,
  user: AuthUser,
  workspace: RequestWorkspace,
) {
  const prefs = await findTimezoneByUserId(user.id);
  const timezone = prefs?.timezone ?? undefined;

  let caseId: string | null = null;

  if (request.case_id) {
    const caseData = await findCaseById(request.case_id, workspace.id);

    if (!caseData) {
      throw new AppError(
        CALENDAR_MESSAGES.CASE_NOT_FOUND_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }

    caseId = caseData.id;
  }

  await createCalendarEvent({
    title: request.title.trim(),
    description: request.description?.trim() ?? null,
    start_date: parseDateAsUserTimezoneUtc(request.start_date, timezone),
    end_date: parseDateAsUserTimezoneUtc(request.end_date, timezone),
    location: request.location?.trim() ?? null,
    reminder_minutes: request.reminder_minutes ?? null,
    workspace_id: workspace.id,
    created_by_user_id: user.id,
    case_id: caseId,
    color: request.color,
  });
}