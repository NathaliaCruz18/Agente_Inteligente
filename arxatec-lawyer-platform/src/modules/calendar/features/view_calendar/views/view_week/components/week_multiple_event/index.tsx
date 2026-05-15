import type { CalendarEvent } from "../../../../types";
import { calculateAbsolutePosition } from "../../utils";
import { WeekEvent } from "../week_event";

interface Props {
  eventGroup: CalendarEvent[];
  groupStartTime: string;
  groupEndTime: string;
}

export const WeekMultipleEvent: React.FC<Props> = ({
  eventGroup,
  groupStartTime,
  groupEndTime,
}) => {
  const containerPosition = calculateAbsolutePosition(
    groupStartTime,
    groupEndTime
  );

  // Calculate the width for each event to maintain readability
  // We'll use a staggered approach where each event is slightly offset
  const offsetStep = 4; // pixels to offset each subsequent event
  const totalOffset = (eventGroup.length - 1) * offsetStep;

  return (
    <div
      className="absolute z-30 w-full pointer-events-none"
      style={{
        top: containerPosition.top,
        height: containerPosition.height,
      }}
    >
      {eventGroup.map((event, index) => {
        const position = calculateAbsolutePosition(
          event.startTime,
          event.endTime
        );

        // Adjust position to be relative to the container
        const relativeTop =
          parseFloat(position.top) - parseFloat(containerPosition.top);

        // Calculate left offset for staggering effect
        const leftOffset = index * offsetStep;

        // Calculate width to account for the total staggering
        const eventWidth = `calc(100% - ${totalOffset}px)`;

        return (
          <div
            key={event.id}
            className="absolute h-full"
            style={{
              left: `${leftOffset}px`,
              width: eventWidth,
              zIndex: index, // Higher index = appears on top
            }}
          >
            <WeekEvent
              event={event}
              position={{
                ...position,
                top: `${relativeTop}px`,
                width: "100%",
                left: "0",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
