import { AsyncBoundary, Skeleton, StatusMessage } from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { CalendarSearch, CalendarX, ClockIcon, MapPinIcon } from "lucide-react";
import { getEvents } from "../../services";
import { cn, convertTo12Hour, getHour } from "@/utilities";
import { addDays, format } from "date-fns";
import { useState } from "react";
import { UpdateEventSheet } from "../update_event_sheet";
import { es } from "date-fns/locale";
import { COLOR_OPTIONS } from "@/types";
import { useCalendarParams } from "@/modules/calendar/hooks";

const LoadingState = () => {
  return <Skeleton className="w-full h-[200px] mt-4"></Skeleton>;
};

const ErrorState = () => {
  return (
    <StatusMessage
      icon={CalendarX}
      title="Ocurrió un error al cargar los eventos"
      description=" Ocurrió un error al cargar los eventos, intenta nuevamente si el problema persiste, contacta al soporte."
      size="sm"
    />
  );
};

const EmptyState = () => {
  return (
    <StatusMessage
      color="white"
      icon={CalendarSearch}
      title="No tienes próximos eventos"
      description="Lamentablemente, no tienes próximos eventos, podrías agregar uno en la página de calendario."
      size="sm"
    />
  );
};

export const SoonEvents = () => {
  const [open, setOpen] = useState(false);
  const [eventId, setEventId] = useState<string | undefined>(undefined);
  const currentDate = new Date();
  const hour = currentDate.getHours();
  const start = new Date(currentDate.setHours(hour, 0, 0, 0));
  const end = new Date(addDays(currentDate, 3).setHours(23, 59, 59, 999));
  const handleOpenUpdateEventSheet = (id: string) => {
    setEventId(id);
    setOpen(true);
  };
  const { workspaceId } = useCalendarParams();

  const { data, isPending, isError } = useQuery({
    queryKey: ["soon-events", workspaceId, start, end],
    queryFn: () => getEvents(workspaceId!, start, end, 4),
  });

  return (
    <div className="mt-2 border py-4 bg-background rounded-md">
      <div className="px-4 mb-2">
        <h2 className="text-sm text-primary">Próximos eventos</h2>
      </div>

      <div className="px-4">
        <AsyncBoundary
          isLoading={isPending}
          isError={isError}
          data={data}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
          EmptyComponent={<EmptyState />}
        >
          {(events) => (
            <div className="overflow-hidden rounded-md bg-card">
              {events.map((event) => (
                <button
                  key={event.id}
                  onClick={() => handleOpenUpdateEventSheet(event.id)}
                  className="grid grid-cols-[40px_2px_auto] py-2 px-2 items-center gap-2 w-full cursor-pointer hover:bg-accent transition-all duration-300 overflow-hidden rounded-md"
                >
                  <div className="flex flex-col bg-accent p-2 rounded-md h-full items-center justify-center">
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-xs font-semibold">
                        {format(event.start_date, "dd", { locale: es })}
                      </span>
                      <span className="text-xs text-muted-foreground leading-2">
                        {format(event.start_date, "MMM", {
                          locale: es,
                        }).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div
                    className={cn(
                      `w-[2px] h-14 rounded-md`,
                      `${
                        COLOR_OPTIONS.find((c) => c.value === event.color)
                          ?.color
                      }`
                    )}
                  ></div>
                  <div className="grid items-start justify-start w-full">
                    <p className="text-sm text-left w-full text-ellipsis overflow-hidden whitespace-nowrap">
                      {event.title}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <ClockIcon className="size-3" />{" "}
                      {convertTo12Hour(getHour(event.start_date))} -{" "}
                      {convertTo12Hour(getHour(event.end_date))}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <MapPinIcon className="size-3" />{" "}
                      {event.location || "No hay ubicación"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </AsyncBoundary>
      </div>
      <UpdateEventSheet id={eventId} open={open} onOpenChange={setOpen} />
    </div>
  );
};
