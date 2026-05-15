import { Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { X } from "lucide-react";
import { cn, convertTo12Hour } from "@/utilities";
import type { CalendarDay } from "../../types";

interface Props {
  day: CalendarDay;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  setSelectedEvent: (id: string | null) => void;
  setOpenUpdateSheet: (open: boolean) => void;
  trigger: React.ReactNode;
}

export const DayEventsPopover: React.FC<Props> = ({
  day,
  open,
  onOpenChange,
  setSelectedEvent,
  setOpenUpdateSheet,
  trigger,
}) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-[250px] bg-background relative p-2">
        <button
          onClick={() => onOpenChange(false)}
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
                onOpenChange(false);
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
  );
};
