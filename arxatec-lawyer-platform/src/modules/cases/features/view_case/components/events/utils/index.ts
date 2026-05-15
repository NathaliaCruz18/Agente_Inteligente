import { format } from "date-fns";
import type { GroupedEventsType } from "../types";
import type { Event } from "@/types";

export function groupEventsByDate(events: Event[]): GroupedEventsType[] {
  const map = new Map<string, Event[]>();

  for (const event of events) {
    const date = format(new Date(event.start_date), "yyyy-MM-dd");
    if (!map.has(date)) {
      map.set(date, []);
    }
    map.get(date)!.push(event);
  }

  const grouped = Array.from(map.entries()).map(([date, events]) => ({
    date,
    events,
  }));

  grouped.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return grouped;
}
