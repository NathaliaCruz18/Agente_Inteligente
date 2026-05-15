import { generateCalendarDays } from "../utils";
import { useDayEvents } from "../../../hooks";
import { Day, DayMobile, WeekDaysHeader } from "../components";
import { UpdateEventSheet } from "../../../components";
import { useState } from "react";

interface Props {
  date: Date;
}

export const ViewMonth: React.FC<Props> = ({ date }) => {
  const [openUpdateSheet, setOpenUpdateSheet] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

  const currentDate = date ? new Date(date) : new Date();
  const monthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );
  monthStart.setHours(0, 0, 0, 0);
  const monthEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  );
  monthEnd.setHours(23, 59, 59, 999);

  const { events } = useDayEvents(monthStart, monthEnd);
  const days = generateCalendarDays(date, events);

  return (
    <>
      <div className="bg-muted flex min-h-0 w-full flex-1 flex-col">
        <div className="shadow-sm ring-1 ring-border lg:flex lg:flex-auto lg:flex-col h-full">
          <WeekDaysHeader />
          <div className="flex text-xs/6 text-foreground lg:flex-auto h-full">
            <div className="hidden w-full lg:grid lg:grid-cols-7 lg:grid-rows-6 lg:gap-px">
              {days.map((day) => (
                <Day
                  day={day}
                  setSelectedEvent={setSelectedEvent}
                  setOpenUpdateSheet={setOpenUpdateSheet}
                />
              ))}
            </div>
            <div className="isolate grid w-full grid-cols-7 grid-rows-6 gap-px lg:hidden">
              {days.map((day) => (
                <DayMobile
                  key={day.date}
                  day={day}
                  setSelectedEvent={setSelectedEvent}
                  setOpenUpdateSheet={setOpenUpdateSheet}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <UpdateEventSheet
        id={selectedEvent ?? undefined}
        open={openUpdateSheet}
        onOpenChange={setOpenUpdateSheet}
      />
    </>
  );
};
