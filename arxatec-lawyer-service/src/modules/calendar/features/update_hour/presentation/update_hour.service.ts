import { UpdateHourRequest } from '../domain/update_hour.payload';
import {
  findEventById,
  findTimezoneByUserId,
  updateEventTime,
} from '../data/update_hour.repository';
import { AppError } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { AuthUser, RequestWorkspace } from '../../../../../types';
import { parseDateAsUserTimezoneUtc } from '../../../../../utils/date';

export async function updateHourService(
  id: string,
  request: UpdateHourRequest,
  user: AuthUser,
  workspace: RequestWorkspace,
) {
  const existing = await findEventById(id, workspace.id);

  if (!existing) {
    throw new AppError(CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const prefs = await findTimezoneByUserId(user.id);

  const startDate = parseDateAsUserTimezoneUtc(request.start_date, prefs?.timezone);
  const endDate = parseDateAsUserTimezoneUtc(request.end_date, prefs?.timezone);

  if (startDate >= endDate) {
    throw new AppError(
      CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  await updateEventTime(id, startDate, endDate);
}