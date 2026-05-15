import { toUserTimezoneISO } from '../../../../../utils/date';
import { GetListRequest, GetListResponse } from '../domain/get_list.payload';
import { findEvents, findTimezoneByUserId } from '../data/get_list.repository';
import { RequestWorkspace } from '../../../../../types';
import { fromPrismaCalendarColor } from '../../../../../infrastructure';

export async function getListService(
  query: GetListRequest,
  workspace: RequestWorkspace,
  userId: string,
): Promise<GetListResponse> {
  const start = query.start ? new Date(query.start) : undefined;
  const end = query.end ? new Date(query.end) : undefined;

  const [rows, prefs] = await Promise.all([
    findEvents({
      workspaceId: workspace.id,
      caseId: query.case_id,
      start,
      end,
    }),
    findTimezoneByUserId(userId),
  ]);

  const tz = prefs?.timezone ?? undefined;

  const events = rows.map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    start_date: toUserTimezoneISO(e.start_date, tz),
    end_date: toUserTimezoneISO(e.end_date, tz),
    location: e.location,
    reminder_minutes: e.reminder_minutes ?? undefined,
    color: fromPrismaCalendarColor(e.color),
    case: e.case ? { id: e.case.id, title: e.case.title } : null,
  }));

  return events;
}
