import { useState } from "react";
import type { CalendarDay } from "../../types";
import { DayEventsPopover } from "../day_events_popover";

interface Props {
  day: CalendarDay;
  setSelectedEvent: (id: string | null) => void;
  setOpenUpdateSheet: (open: boolean) => void;
}

export const DayMobile: React.FC<Props> = ({
  day,
  setSelectedEvent,
  setOpenUpdateSheet,
}) => {
  const [openPopover, setOpenPopover] = useState(false);

  return (
    <DayEventsPopover
      day={day}
      open={openPopover}
      onOpenChange={setOpenPopover}
      setSelectedEvent={setSelectedEvent}
      setOpenUpdateSheet={setOpenUpdateSheet}
      trigger={
        <button
          type="button"
          data-is-today={day.isToday ? "" : undefined}
          data-is-selected={day.isSelected ? "" : undefined}
          data-is-current-month={day.isCurrentMonth ? "" : undefined}
          className="group relative flex h-full flex-col px-3 py-2 not-data-is-current-month:bg-muted not-data-is-selected:not-data-is-current-month:not-data-is-today:text-muted-foreground hover:bg-accent focus:z-10 data-is-current-month:bg-background not-data-is-selected:data-is-current-month:not-data-is-today:text-foreground data-is-current-month:hover:bg-accent data-is-selected:font-semibold data-is-selected:text-primary-foreground data-is-today:font-semibold not-data-is-selected:data-is-today:text-primary"
        >
          <time
            dateTime={day.date}
            className="ml-auto group-not-data-is-current-month:opacity-75 in-data-is-selected:flex in-data-is-selected:size-6 in-data-is-selected:items-center in-data-is-selected:justify-center in-data-is-selected:rounded-full in-data-is-selected:not-in-data-is-today:bg-primary in-data-is-selected:in-data-is-today:bg-primary"
          >
            {day.date.split("-").pop()?.replace(/^0/, "") ?? ""}
          </time>
          <span className="sr-only">{day.events.length} eventos</span>
          {day.events.length > 0 ? (
            <span className="-mx-0.5 mt-auto flex flex-wrap-reverse">
              {day.events.map((event) => (
                <span
                  key={event.id}
                  className={`mx-0.5 mb-1 size-1.5 rounded-full ${event.bgColor}`}
                />
              ))}
            </span>
          ) : null}
        </button>
      }
    />
  );
};

