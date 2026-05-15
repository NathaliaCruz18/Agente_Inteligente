import type { CalendarEvent } from "../../../../types";
import { WeekDraggableEvent } from "../week_draggable_event";
import { WeekEventCard } from "../week_event_card";

interface Props {
  event: CalendarEvent;
  position: { top: string; height: string; left: string; width: string };
}

export const WeekEvent: React.FC<Props> = ({ event, position }) => {
  return (
    <div
      className="absolute z-50 flex flex-col overflow-hidden rounded-md text-xs leading-tight hover:z-30 transition-all duration-200 pointer-events-auto"
      style={{
        top: position.top,
        height: position.height,
        left: position.left,
        width: position.width,
      }}
    >
      <WeekDraggableEvent event={event} className="h-full w-full">
        <WeekEventCard event={event} className="h-full w-full" />
      </WeekDraggableEvent>
    </div>
  );
};
