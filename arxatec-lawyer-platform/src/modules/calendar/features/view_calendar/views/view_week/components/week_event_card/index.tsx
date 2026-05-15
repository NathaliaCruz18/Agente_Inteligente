import { cn, convertTo12Hour } from "@/utilities";
import type { CalendarEvent } from "../../../../types";
import { EventContextMenuWrapper } from "../../../../components";

interface Props {
  event: CalendarEvent;
  isDragging?: boolean;
  className?: string;
  style?: React.CSSProperties;
  hideContextMenu?: boolean;
}

export const WeekEventCard: React.FC<Props> = ({
  event,
  isDragging,
  className,
  style,
  hideContextMenu = false,
}) => {
  const content = (
    <div className="h-full w-full">
      <div className="font-medium text-sm leading-3 text-background">
        {event.title}
      </div>
      <div className="text-sm opacity-70 text-background">
        {convertTo12Hour(event.startTime)} - {convertTo12Hour(event.endTime)}
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-md text-xs leading-tight transition-all duration-200 pointer-events-auto",
        "rounded-md border px-2 py-1",
        event.bgColor,
        "border-background hover:contrast-60 dark:hover:contrast-150",
        isDragging && "shadow-lg ring-2 ring-primary ring-opacity-50",
        className
      )}
      style={style}
    >
      {hideContextMenu ? (
        content
      ) : (
        <EventContextMenuWrapper eventId={event.id}>
          {content}
        </EventContextMenuWrapper>
      )}
    </div>
  );
};
