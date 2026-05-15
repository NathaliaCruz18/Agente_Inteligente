import { AppError } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { UpdateRequest } from '../domain/update.payload';
import { UpdateData } from '../../../../../types/calendar';
import {
  findCaseById,
  findEventById,
  findTimezoneByUserId,
  updateCalendarEventById,
} from '../data/update.repository';
import { AuthUser, CalendarColor, RequestWorkspace } from '../../../../../types';
import { parseDateAsUserTimezoneUtc } from '../../../../../utils/date';

export async function updateService(
  id: string,
  request: UpdateRequest,
  user: AuthUser,
  workspace: RequestWorkspace,
) {
  const prefs = await findTimezoneByUserId(user.id);

  const event = await findEventById(id, workspace.id);

  if (!event) {
    throw new AppError(CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  if (event.workspace_id !== workspace.id) {
    throw new AppError(
      CALENDAR_MESSAGES.NO_PERMISSIONS_TO_UPDATE_EVENT,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const data: UpdateData = {};

  if (typeof request.title !== 'undefined') {
    data.title = request.title.trim();
  }

  if (typeof request.description !== 'undefined') {
    data.description = request.description?.trim() ?? null;
  }

  if (typeof request.location !== 'undefined') {
    data.location = request.location?.trim() ?? null;
  }

  if (typeof request.reminder_minutes !== 'undefined') {
    data.reminder_minutes = request.reminder_minutes ?? null;
  }

  if (typeof request.color !== 'undefined') {
    data.color = request.color as CalendarColor;
  }

  const startDate = request.start_date
    ? parseDateAsUserTimezoneUtc(request.start_date, prefs?.timezone)
    : undefined;

  const endDate = request.end_date
    ? parseDateAsUserTimezoneUtc(request.end_date, prefs?.timezone)
    : undefined;

  if (startDate) {
    data.start_date = startDate;
  }

  if (endDate) {
    data.end_date = endDate;
  }

  if (startDate && endDate && startDate >= endDate) {
    throw new AppError(
      CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  if (typeof request.case_id !== 'undefined') {
    if (request.case_id === null) {
      data.case = { disconnect: true };
    } else {
      const caseData = await findCaseById(request.case_id, workspace.id);

      if (!caseData) {
        throw new AppError(
          CALENDAR_MESSAGES.CASE_NOT_FOUND_ERROR,
          HttpStatusCodes.BAD_REQUEST.code,
        );
      }

      if (caseData.workspace_id !== workspace.id) {
        throw new AppError(
          CALENDAR_MESSAGES.NO_PERMISSIONS_TO_UPDATE_EVENT,
          HttpStatusCodes.FORBIDDEN.code,
        );
      }

      data.case = { connect: { id: caseData.id } };
    }
  }

  await updateCalendarEventById(id, data);
}