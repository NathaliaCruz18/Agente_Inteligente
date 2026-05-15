import { generateCalendarDays } from "../utils";
import { useDayEvents } from "../../../hooks";
import { DayList } from "../components";
import { UpdateEventSheet } from "../../../components";
import { useState } from "react";
import { startOfMonth, endOfMonth } from "date-fns";
import { AsyncBoundary, Skeleton, StatusMessage } from "arxatec-ui";
import { CalendarDays } from "lucide-react";

interface Props {
  date: Date;
}

const LoadingState = () => (
  <div className="flex h-full items-center justify-center p-6">
    <Skeleton className="w-full h-full" />
  </div>
);

export const ErrorState = () => (
  <div className="w-full p-6">
    <StatusMessage
      title="Sucedio un error al obtener los eventos"
      description="Vuelve a intentarlo dentro de unos minutos, si el error persiste, contacta con soporte."
      icon={CalendarDays}
    />
  </div>
);

export const ViewSchedule: React.FC<Props> = ({ date }) => {
  const [openUpdateSheet, setOpenUpdateSheet] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  const { events, isPending, isError } = useDayEvents(monthStart, monthEnd);
  const days = generateCalendarDays(date, events);

  const handleEventClick = (eventId: string) => {
    setSelectedEvent(eventId);
    setOpenUpdateSheet(true);
  };

  return (
    <>
      <div className="bg-background flex min-h-0 w-full flex-1 flex-col overflow-y-auto">
        <AsyncBoundary
          isLoading={isPending}
          isError={isError}
          data={events}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
          EmptyComponent={
            <DayList days={days} onEventClick={handleEventClick} />
          }
        >
          {() => <DayList days={days} onEventClick={handleEventClick} />}
        </AsyncBoundary>
      </div>

      <UpdateEventSheet
        id={selectedEvent ?? undefined}
        open={openUpdateSheet}
        onOpenChange={setOpenUpdateSheet}
      />
    </>
  );
};
