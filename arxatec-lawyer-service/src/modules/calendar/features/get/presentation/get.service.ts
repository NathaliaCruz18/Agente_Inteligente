import { toUserTimezoneISO } from '../../../../../utils/date';
import { AppError } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { getCalendarEventWithDetails, findTimezoneByUserId } from '../data/get.repository';
import { GetResponse } from '../domain/get.payload';

export async function getService(
  id: string,
  workspaceId: string,
  userId: string,
): Promise<GetResponse> {
  const [event, prefs] = await Promise.all([
    getCalendarEventWithDetails(id, workspaceId),
    findTimezoneByUserId(userId),
  ]);

  if (!event) {
    throw new AppError(
      CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const timezone = prefs?.timezone ?? null;

  return {
    id: event.id,
    title: event.title,
    description: event.description ?? undefined,
    start_date: toUserTimezoneISO(event.start_date, timezone),
    end_date: toUserTimezoneISO(event.end_date, timezone),
    location: event.location ?? undefined,
    reminder_minutes: event.reminder_minutes ?? undefined,
    color: event.color,
    case_id: event.case_id ?? undefined,
  };
}