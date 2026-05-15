import { useDraggable } from "@dnd-kit/core";
import { cn } from "@/utilities";
import type { CalendarEvent } from "../../../../types";

interface Props {
  event: CalendarEvent;
  children: React.ReactNode;
  className?: string;
}

export const WeekDraggableEvent: React.FC<Props> = ({
  event,
  children,
  className,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: event.id,
  });

  const style: React.CSSProperties = {
    // transform: CSS.Translate.toString(transform), // Disabled for DragOverlay
    zIndex: isDragging ? 1000 : "auto",
    opacity: isDragging ? 0.3 : 1, // Dim the original when dragging
    cursor: "grab",
    touchAction: "none",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(className, isDragging && "cursor-grabbing")}
    >
      {children}
    </div>
  );
};
