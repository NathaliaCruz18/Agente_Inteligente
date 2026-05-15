import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEvents } from "../../services";
import { toast } from "sonner";
import type { CalendarEvent } from "../../types";
import type { CalendarColor, Event } from "@/types";
import { getHour } from "@/utilities";
import { COLOR_OPTIONS } from "@/types";
import { useCalendarParams } from "@/modules/calendar/hooks";

function convertEvents(events: Event[]): CalendarEvent[] {
  const getBgColor = (color: CalendarColor) => {
    return (
      COLOR_OPTIONS.find((c) => c.value === color)?.color ??
      "bg-muted-foreground"
    );
  };

  return events.map((event) => ({
    id: event.id,
    title: event.title,
    startTime: getHour(event.start_date),
    endTime: getHour(event.end_date),
    bgColor: getBgColor(event.color),
    date: event.start_date,
  }));
}

export const useDayEvents = (start: Date, end: Date) => {
  const { workspaceId } = useCalendarParams();
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const { data, isPending, isError } = useQuery({
    queryKey: ["calendar-events", workspaceId, start, end],
    queryFn: () => getEvents(workspaceId!, start, end),
  });

  useEffect(() => {
    if (data && !isPending) setEvents(convertEvents(data));
    if (isError) {
      toast.error("Error al obtener los eventos", {
        description:
          "Intenta nuevamente, si el problema persiste, contacta al soporte.",
      });
    }
  }, [data, isError, isPending]);

  return { events, setEvents, isPending, isError };
};
