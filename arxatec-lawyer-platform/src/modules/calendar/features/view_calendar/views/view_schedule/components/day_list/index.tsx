import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { CalendarDay } from "../../types";

interface Props {
  days: CalendarDay[];
  onEventClick: (eventId: string) => void;
}

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes);
  // Format to "h:mmam/pm" but lowercase
  return format(date, "h:mma").toLowerCase();
};

export const DayList: React.FC<Props> = ({ days, onEventClick }) => {
  return (
    <div className="flex flex-col w-full pb-20">
      {days.map((day) => (
        <div
          key={day.date}
          className="flex border-b border-muted py-6 transition-colors group"
        >
          {/* Date Column */}
          <div className="w-20 sm:w-32 flex flex-col items-start justify-start pt-1 px-6 text-muted-foreground shrink-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-2xl font-medium text-foreground">
                {format(new Date(day.date + "T00:00:00"), "d")}
              </span>
              <span className="text-xs sm:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                {format(new Date(day.date + "T00:00:00"), "MMM, EEE", {
                  locale: es,
                }).replace(".", "")}
              </span>
            </div>
          </div>

          {/* Events Column */}
          <div className="flex-1 flex flex-col gap-1 pr-6">
            {day.events.length > 0 ? (
              day.events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center gap-4 text-sm group/event cursor-pointer rounded-md transition hover:bg-accent px-2"
                  onClick={() => onEventClick(event.id)}
                >
                  <div
                    className={`size-2.5 rounded-full shrink-0 ${event.bgColor}`}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:gap-8 w-full">
                    <span className="text-muted-foreground font-normal min-w-[140px] text-[13px]">
                      {formatTime(event.startTime)} –{" "}
                      {formatTime(event.endTime)}
                    </span>
                    <span className="font-medium text-foreground text-[13px]">
                      {event.title}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-6" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
