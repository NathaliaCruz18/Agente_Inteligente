import { useState } from "react";
import { ConfirmationUpdateDialog } from "../../view_day/components";
import { CreateEventSheet } from "../../../components";
import type { TimeSlotType } from "../../../types";
import { useDayEvents } from "../../../hooks";
import { WeekGrid } from "../components";
import { useWeekEventDragAndDrop } from "../hooks";
import { startOfWeek, endOfWeek } from "date-fns";

interface Props {
  date: Date;
  setDate: (date: Date) => void;
}

export const ViewWeek: React.FC<Props> = ({ date, setDate }) => {
  const currentDate = date ? new Date(date) : new Date();
  // Calculate start and end of the week (assuming Monday start)
  const start = startOfWeek(currentDate, { weekStartsOn: 1 });
  const end = endOfWeek(currentDate, { weekStartsOn: 1 });

  // Adjust end date to include the full last day
  end.setHours(23, 59, 59, 999);

  const [openCreateEventSheet, setOpenCreateEventSheet] = useState(false);
  const [timeSlot, setTimeSlot] = useState<TimeSlotType | null>(null);

  const { events, setEvents } = useDayEvents(start, end);
  const { sensors, handleDragEnd, pendingUpdate, confirmUpdate, cancelUpdate } =
    useWeekEventDragAndDrop(events, setEvents);

  const onTimeSlotClick = (
    startTime: string,
    endTime: string,
    dayDate: Date
  ) => {
    // We need to pass the specific date of the clicked slot
    // This might require updating CreateEventSheet to accept a full date or handling it here
    // For now, let's assume we set the global date to the clicked day
    setDate(dayDate);
    setTimeSlot({ startTime, endTime });
    setOpenCreateEventSheet(true);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-auto flex-col overflow-auto">
        <WeekGrid
          events={events}
          sensors={sensors}
          handleDragEnd={handleDragEnd}
          onTimeSlotClick={onTimeSlotClick}
          startDate={start}
        />
      </div>
      <CreateEventSheet
        date={date}
        timeSlot={timeSlot}
        open={openCreateEventSheet}
        onOpenChange={setOpenCreateEventSheet}
      />
      <ConfirmationUpdateDialog
        open={!!pendingUpdate}
        newStartTime={pendingUpdate?.newStartTime}
        newEndTime={pendingUpdate?.newEndTime}
        onConfirm={confirmUpdate}
        onCancel={cancelUpdate}
      />
    </div>
  );
};
