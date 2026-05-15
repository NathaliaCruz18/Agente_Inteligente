import { AsyncBoundary, Button, ScrollArea } from "arxatec-ui";
import {
  CalendarArrowUp,
  CalendarPlus,
  Clock,
  FileText,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getCaseEvents } from "./services";
import { useQuery } from "@tanstack/react-query";
import { groupEventsByDate } from "./utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { EmptyState, ErrorState, LoadingState } from "./components";
import { cn, convertTo12Hour, getHour } from "@/utilities";
import { useState } from "react";
import {
  CreateEventSheet,
  UpdateEventSheet,
} from "@/modules/calendar/features/view_calendar/components";
import { RouteHelpers } from "@/routes/routes";
import { COLOR_OPTIONS } from "@/types";
import { useCaseParams } from "@/modules/cases/hooks";

export const Events = () => {
  const date = new Date();
  const startTime = `${date.getHours()}:${date.getMinutes()}`;
  date.setHours(date.getHours() + 1);
  const endTime = `${date.getHours()}:${date.getMinutes()}`;
  const [openCreateEventSheet, setOpenCreateEventSheet] = useState(false);
  const [openUpdateEventSheet, setOpenUpdateEventSheet] = useState(false);
  const [eventId, setEventId] = useState<string | null>(null);
  const { workspaceId, caseId } = useCaseParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["case-events", workspaceId, caseId],
    queryFn: () => getCaseEvents(workspaceId!, caseId!),
  });

  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-2  flex-wrap w-full md:w-auto">
        <h2 className="text-base font-normal text-primary">Mis eventos</h2>
        <div className="gap-2 flex items-center flex-wrap w-full md:w-auto">
          <Link
            to={RouteHelpers.viewCalendar(workspaceId!)}
            className="w-full md:w-auto block"
          >
            <Button variant="outline" className="w-full md:w-auto" size="sm">
              <CalendarArrowUp />
              Ir al calendario
            </Button>
          </Link>
          <Button
            onClick={() => setOpenCreateEventSheet(true)}
            className="w-full md:w-auto"
            size="sm"
          >
            <CalendarPlus />
            Crear evento
          </Button>
        </div>
      </div>
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
        EmptyComponent={<EmptyState />}
      >
        {(data) => {
          const groupedEvents = groupEventsByDate(data);
          return (
            <div className="h-[calc(100vh-73px)]">
              <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:h-full">
                <div className="h-full grid grid-rows-1">
                  <div className="flex-1 min-h-0 flex flex-col rounded-md overflow-hidden">
                    <div className="bg-card border-border  border h-full rounded-md overflow-hidden">
                      {groupedEvents.map((event, idx) => {
                        const firstEventDate = new Date(
                          event.events[0].start_date,
                        );
                        return (
                          <div key={event.date}>
                            <div
                              className={cn(
                                "flex flex-col px-4 border-y py-4",
                                idx === 0 ? "border-t-0" : "",
                              )}
                            >
                              <h2 className="text-sm font-normal capitalize">
                                {format(firstEventDate, "EEEE", { locale: es })}
                              </h2>
                              <p className="text-sm text-muted-foreground">
                                {format(
                                  firstEventDate,
                                  "dd 'de' MMMM 'del' yyyy",
                                  {
                                    locale: es,
                                  },
                                )}
                              </p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2">
                              {event.events.map((item) => (
                                <button
                                  onClick={() => {
                                    setEventId(item.id);
                                    setOpenUpdateEventSheet(true);
                                  }}
                                  key={item.id}
                                  className="px-4 flex items-center gap-3 hover:bg-border py-2 transition-all duration-300 cursor-pointer"
                                >
                                  <div
                                    className={cn(
                                      "w-[3px] max-h-32 h-full min-h-20 rounded-md shrink-0",
                                      COLOR_OPTIONS.find(
                                        (c) => c.value === item.color,
                                      )?.color,
                                    )}
                                  ></div>
                                  <div className="w-full">
                                    <h2 className="text-sm font-medium text-left w-full">
                                      {item.title}
                                    </h2>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="flex items-center gap-2 text-muted-foreground">
                                        <Clock className="size-4" />
                                        <p className="text-sm">
                                          {convertTo12Hour(
                                            getHour(item.start_date),
                                          )}{" "}
                                          -{" "}
                                          {convertTo12Hour(
                                            getHour(item.end_date),
                                          )}
                                        </p>
                                      </span>
                                      <span className="flex items-center gap-2 text-muted-foreground">
                                        <MapPin className="size-4" />
                                        <p className="text-sm">
                                          {item.location || "No hay ubicación"}
                                        </p>
                                      </span>
                                    </div>
                                    <span className="flex items-start gap-2 text-muted-foreground mt-1 w-full">
                                      <FileText className="w-4 h-4 flex-none" />
                                      <p className="text-sm w-full text-left">
                                        {item.description ||
                                          "No hay descripción"}
                                      </p>
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          );
        }}
      </AsyncBoundary>
      <CreateEventSheet
        open={openCreateEventSheet}
        onOpenChange={setOpenCreateEventSheet}
        timeSlot={{
          startTime,
          endTime,
        }}
        caseId={caseId}
      />
      <UpdateEventSheet
        id={eventId!}
        open={openUpdateEventSheet}
        onOpenChange={setOpenUpdateEventSheet}
      />
    </>
  );
};
