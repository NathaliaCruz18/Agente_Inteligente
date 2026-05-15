import { convertTo12Hour } from "@/utilities";
import { DraggableEvent } from "../";
import { EventContextMenuWrapper } from "../../../../components";
import type { CalendarEvent } from "../../../../types";

interface Props {
  event: CalendarEvent;
  position: {
    top: string;
    height: string;
    left: string;
    width: string;
  };
}

export const Event: React.FC<Props> = ({ event, position }) => {
  return (
    <div
      key={event.id}
      style={{
        position: "absolute",
        top: position.top,
        height: position.height,
        left: position.left,
        width: position.width,
        zIndex: 20,
      }}
      className="pointer-events-none group/container"
    >
      <DraggableEvent event={event}>
        <EventContextMenuWrapper eventId={event.id}>
          <div
            style={{
              position: "absolute",
              top: "0px",
              height: position.height,
              width: "100%",
            }}
            className={`rounded-md border hover:contrast-60 dark:hover:contrast-150 border-background ${event.bgColor} p-2 text-xs pointer-events-auto cursor-grab active:cursor-grabbing transition-all duration-200`}
          >
            <p className="font-medium text-sm text-background">{event.title}</p>
            <p className="text-sm opacity-70 text-background">
              {convertTo12Hour(event.startTime)} -{" "}
              {convertTo12Hour(event.endTime)}
            </p>
          </div>
        </EventContextMenuWrapper>
      </DraggableEvent>
    </div>
  );
};
