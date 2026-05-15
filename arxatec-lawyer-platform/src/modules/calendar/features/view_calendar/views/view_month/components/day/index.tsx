import { useState } from "react";
import type { CalendarDay } from "../../types";
import { Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale/es";
import { X } from "lucide-react";
import { cn, convertTo12Hour } from "@/utilities";

interface Props {
  day: CalendarDay;
  setSelectedEvent: (id: string | null) => void;
  setOpenUpdateSheet: (open: boolean) => void;
}

export const Day: React.FC<Props> = ({
  day,
  setSelectedEvent,
  setOpenUpdateSheet,
}) => {
  const [openMoreDay, setOpenMoreDay] = useState<string | null>(null);

  return (
    <div
      key={day.date}
      data-is-today={day.isToday ? "" : undefined}
      data-is-current-month={day.isCurrentMonth ? "" : undefined}
      className="group relative bg-muted text-muted-foreground data-is-current-month:bg-background"
    >
      <time
        dateTime={day.date}
        className="relative mt-[4px] mx-auto block w-fit group-not-data-is-current-month:opacity-75 in-data-is-today:flex in-data-is-today:size-6 in-data-is-today:items-center in-data-is-today:justify-center in-data-is-today:rounded-full in-data-is-today:bg-primary in-data-is-today:font-semibold in-data-is-today:text-primary-foreground"
      >
        {day.date.split("-").pop()?.replace(/^0/, "") ?? ""}
      </time>
      {day.events.length > 0 ? (
        <ol>
          {day.events.slice(0, 5).map((event) => (
            <li
              key={event.id}
              onClick={() => {
                setSelectedEvent(event.id);
                setOpenUpdateSheet(true);
              }}
              className={cn(
                "px-[4px] rounded-md py-[0px] hover:bg-accent cursor-pointer"
              )}
            >
              <div className="group flex gap-1 items-center">
                <div
                  className={cn(
                    "w-[10px] h-[10px] rounded-full flex-shrink-0",
                    event.bgColor
                  )}
                ></div>
                <time
                  dateTime={event.date}
                  className=" hidden flex-none text-muted-foreground group-hover:text-primary xl:block"
                >
                  {convertTo12Hour(event.startTime)}
                </time>
                <p className="flex-auto truncate font-medium text-foreground group-hover:text-primary">
                  {event.title}
                </p>
              </div>
            </li>
          ))}
          {day.events.length > 2 ? (
            <Popover
              open={openMoreDay === day.date}
              onOpenChange={(open) => setOpenMoreDay(open ? day.date : null)}
            >
              <PopoverTrigger>
                <li className="text-muted-foreground hover:bg-accent px-1 rounded-md cursor-pointer absolute bottom-0 right-0 w-full bg-background transition">
                  + {day.events.length - 2} más
                </li>
              </PopoverTrigger>
              <PopoverContent className="w-[250px] bg-background relative p-2">
                <button
                  onClick={() => setOpenMoreDay(null)}
                  className="absolute top-1 right-1 size-6 hover:bg-muted transition text-muted-foreground rounded-full flex items-center justify-center"
                >
                  <X className="size-3" />
                </button>
                <p className="text-xs text-muted-foreground uppercase text-center">
                  {formatDate(day.date + "T00:00:00", "EEEE", { locale: es })}
                </p>
                <h2 className="text-base font-medium text-foreground capitalize text-center">
                  {formatDate(day.date + "T00:00:00", "dd", { locale: es })}
                </h2>
                <ol>
                  {day.events.map((event) => (
                    <li
                      key={event.id}
                      onClick={() => {
                        setSelectedEvent(event.id);
                        setOpenUpdateSheet(true);
                      }}
                      className={cn(
                        "px-[4px] rounded-md py-[4px] hover:bg-accent cursor-pointer"
                      )}
                    >
                      <div className="group flex gap-1 items-center">
                        <div
                          className={cn(
                            "w-[10px] h-[10px] rounded-full flex-shrink-0",
                            event.bgColor
                          )}
                        ></div>
                        <time
                          dateTime={event.date}
                          className=" hidden flex-none text-muted-foreground group-hover:text-primary xl:block text-xs"
                        >
                          {convertTo12Hour(event.startTime)}
                        </time>
                        <p className="flex-auto truncate font-medium text-foreground group-hover:text-primary text-xs">
                          {event.title}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </PopoverContent>
            </Popover>
          ) : null}
        </ol>
      ) : null}
    </div>
  );
};
