import { useState } from "react";
import { useEventDragAndDrop } from "../hooks";
import { ConfirmationUpdateDialog, DayGrid } from "../components/";
import { CreateEventSheet } from "../../../components/";
import type { TimeSlotType } from "../../../types";
import { useDayEvents } from "../../../hooks";

interface Props {
  date: Date;
}

export const ViewDay: React.FC<Props> = ({ date }) => {
  const currentDate = date ? new Date(date) : new Date();
  const start = new Date(currentDate.setHours(0, 0, 0, 0));
  const end = new Date(currentDate.setHours(23, 59, 59, 999));
  const [openCreateEventSheet, setOpenCreateEventSheet] = useState(false);
  const [timeSlot, setTimeSlot] = useState<TimeSlotType | null>(null);

  const { events, setEvents } = useDayEvents(start, end);
  const { sensors, handleDragEnd, pendingUpdate, confirmUpdate, cancelUpdate } =
    useEventDragAndDrop(events, setEvents);

  const onTimeSlotClick = (startTime: string, endTime: string) => {
    setTimeSlot({ startTime, endTime });
    setOpenCreateEventSheet(true);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-auto flex-col overflow-auto">
        <div className="flex w-full flex-auto">
          <div className="w-14 flex-none bg-background ring-1 ring-muted" />
          <div className="grid flex-auto grid-cols-1 grid-rows-1">
            <DayGrid
              events={events}
              sensors={sensors}
              handleDragEnd={handleDragEnd}
              onTimeSlotClick={onTimeSlotClick}
              day={date}
            />
          </div>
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
    </div>
  );
};
