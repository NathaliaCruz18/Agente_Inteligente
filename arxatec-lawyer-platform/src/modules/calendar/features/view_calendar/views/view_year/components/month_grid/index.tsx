import { cn, convertTo12Hour } from "@/utilities";
import type { Month } from "../../utils";
import { Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import { useDayEvents } from "../../../../hooks";
import { useState } from "react";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { X } from "lucide-react";

interface MonthGridProps {
  month: Month;
  setOpenUpdateSheet: (open: boolean) => void;
  setSelectedEvent: (id: string | null) => void;
}

export const MonthGrid: React.FC<MonthGridProps> = ({
  month,
  setOpenUpdateSheet,
  setSelectedEvent,
}) => {
  const [openMoreDay, setOpenMoreDay] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const dateKey = selectedDate ?? todayKey;
  const startDate = new Date(`${dateKey}T00:00:00.000Z`);
  const endDate = new Date(`${dateKey}T23:59:59.999Z`);

  const { events, isPending } = useDayEvents(startDate, endDate);

  const dayEvents = selectedDate
    ? events.filter((event) => event.date.slice(0, 10) === selectedDate)
    : [];

  return (
    <section className="text-center">
      <h2 className="text-sm font-semibold text-foreground">{month.name}</h2>
      <div className="mt-2 grid grid-cols-7 text-xs/6 text-muted-foreground">
        <div>Lu</div>
        <div>Ma</div>
        <div>Mi</div>
        <div>Ju</div>
        <div>Vi</div>
        <div>Sa</div>
        <div>Do</div>
      </div>
      <div className="isolate grid grid-cols-7 gap-px rounded-md mt-2 bg-border text-sm shadow-sm ring-1 ring-border">
        {month.days.map((day, dayIdx) => (
          <Popover
            key={day.date}
            open={openMoreDay === day.date}
            onOpenChange={(open) => {
              setOpenMoreDay(open ? day.date : null);
              if (open) setSelectedDate(day.date);
            }}
          >
            <PopoverTrigger asChild>
              <button
                type="button"
                onClick={() => setSelectedDate(day.date)}
                className={cn(
                  "relative py-1.5 hover:bg-muted focus:z-10",
                  day.isCurrentMonth
                    ? "bg-card text-foreground"
                    : "bg-muted/50 text-muted-foreground",
                  dayIdx === 0 && "rounded-tl-lg",
                  dayIdx === 6 && "rounded-tr-lg",
                  dayIdx === month.days.length - 7 && "rounded-bl-lg",
                  dayIdx === month.days.length - 1 && "rounded-br-lg"
                )}
              >
                <time
                  dateTime={day.date}
                  className={cn(
                    "mx-auto flex size-7 items-center justify-center rounded-full",
                    day.isToday &&
                      "bg-primary font-semibold text-primary-foreground"
                  )}
                >
                  {day.date.split("-").pop()?.replace(/^0/, "")}
                </time>
              </button>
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
              {isPending ? (
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Cargando eventos...
                </p>
              ) : dayEvents.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center mt-2">
                  No hay eventos para este día
                </p>
              ) : (
                <ol className="mt-2 space-y-1">
                  {dayEvents.map((event) => (
                    <li
                      key={event.id}
                      className={cn(
                        "px-[4px] rounded-md py-[4px] hover:bg-accent cursor-pointer"
                      )}
                      onClick={() => {
                        setSelectedEvent(event.id);
                        setOpenUpdateSheet(true);
                      }}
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
                          className="flex-none text-muted-foreground group-hover:text-primary text-xs"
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
              )}
            </PopoverContent>
          </Popover>
        ))}
      </div>
    </section>
  );
};
