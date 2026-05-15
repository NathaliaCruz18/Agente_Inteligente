import { toUserTimezoneISO } from '../../../../../utils/date';
import { GetCaseEventsRequest, GetCaseEventsResponse } from '../domain/get_case_events.payload';
import { findEventsByCase, findTimezoneByUserId } from '../data/get_case_events.repository';
import { fromPrismaCalendarColor } from '../../../../../infrastructure';

export async function getCaseEventsService(
  request: GetCaseEventsRequest,
  workspaceId: string,
  userId: string,
): Promise<GetCaseEventsResponse> {
  const [events, prefs] = await Promise.all([
    findEventsByCase(request.id, workspaceId),
    findTimezoneByUserId(userId),
  ]);

  const tz = prefs?.timezone ?? undefined;

  return events.map((event) => ({
    id: event.id,
    title: event.title,
    description: event.description,
    start_date: toUserTimezoneISO(event.start_date, tz),
    end_date: toUserTimezoneISO(event.end_date, tz),
    location: event.location,
    reminder_minutes: event.reminder_minutes ?? undefined,
    case: event.case,
    color: fromPrismaCalendarColor(event.color),
  }));
}