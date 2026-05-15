import { useState } from "react";
import {
  DndContext,
  closestCenter,
  useSensors,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { addDays, format } from "date-fns";
import { WeekHorizontalLines } from "../week_horizontal_lines";
import { WeekTimeSlot } from "../week_time_slot";
import { WeekTimeSlotHover } from "../week_time_slot_hover";
import { WeekEvent } from "../week_event";
import { WeekMultipleEvent } from "../week_multiple_event";
import { WeekEventCard } from "../week_event_card";
import { CONTAINER_HEIGHT_PX, HEADER_HEIGHT_PX } from "../../constants";
import {
  groupEventsByCollisions,
  calculateAbsolutePosition,
  getGroupTimeRange,
} from "../../utils";
import type { CalendarEvent } from "../../../../types";
import { es } from "date-fns/locale";

export const WeekGrid = ({
  events,
  sensors,
  handleDragEnd,
  onTimeSlotClick,
  startDate,
}: {
  events: CalendarEvent[];
  sensors: ReturnType<typeof useSensors>;
  handleDragEnd: (event: DragEndEvent) => void;
  onTimeSlotClick: (startTime: string, endTime: string, date: Date) => void;
  startDate: Date;
}) => {
  const days = Array.from({ length: 7 }, (_, i) => addDays(startDate, i));
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEndWrapper = (event: DragEndEvent) => {
    setActiveId(null);
    handleDragEnd(event);
  };

  const activeEvent = activeId ? events.find((e) => e.id === activeId) : null;
  const getDayKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEndWrapper}
    >
      <div className="flex w-full flex-auto">
        <div className="w-14 flex-none bg-background ring-1 ring-muted">
          {/* Time Axis Column */}
          <div
            className="relative h-full"
            style={{ height: `${CONTAINER_HEIGHT_PX}px` }}
          >
            {Array.from({ length: 24 }).map((_, hour) => (
              <div
                key={hour}
                className="absolute w-full text-right pr-2 text-xs text-muted-foreground"
                style={{ top: `${HEADER_HEIGHT_PX + hour * 2 * 30 + 20}px` }}
              >
                {hour === 0
                  ? "12AM"
                  : hour < 12
                  ? `${hour}AM`
                  : hour === 12
                  ? "12PM"
                  : `${hour - 12}PM`}
              </div>
            ))}
          </div>
        </div>
        <div className="grid flex-auto grid-cols-7 grid-rows-1 divide-x divide-muted">
          {days.map((day) => {
            const dayKey = getDayKey(day);
            // Filter events for this specific day
            const dayEvents = events.filter((event) => {
              const eventDayKey = event.date.slice(0, 10);
              return eventDayKey === dayKey;
            });

            // Check if this day contains the active event
            const isActiveDay =
              activeId && dayEvents.some((e) => e.id === activeId);

            return (
              <div
                key={day.toISOString()}
                className={`relative flex flex-col ${
                  isActiveDay ? "z-50" : "z-0"
                }`}
              >
                {/* Day Header */}
                <div className="sticky top-0 z-[60] border-b bg-background p-2 text-center text-[10px] sm:text-xs text-muted-foreground font-medium capitalize">
                  <span className="lg:hidden">
                    {format(day, "EEEE", { locale: es })[0]}{" "}
                    {format(day, "d", { locale: es })}
                  </span>
                  <span className="hidden lg:inline">
                    {format(day, "EEEE d", { locale: es })}
                  </span>
                </div>

                {/* Day Content */}
                <div
                  className="relative flex-auto"
                  style={{ height: `${CONTAINER_HEIGHT_PX}px` }}
                >
                  <WeekHorizontalLines />
                  {Array.from({ length: 48 }, (_, i) => (
                    <WeekTimeSlot
                      key={`slot-${day.toISOString()}-${i + 1}`}
                      slotId={`${dayKey}::${i + 1}`}
                      index={i + 1}
                    />
                  ))}
                  {Array.from({ length: 48 }, (_, i) => (
                    <WeekTimeSlotHover
                      key={`hover-slot-${day.toISOString()}-${i + 1}`}
                      slotId={`${i + 1}`}
                      onTimeSlotClick={(start, end) =>
                        onTimeSlotClick(start, end, day)
                      }
                    />
                  ))}

                  {groupEventsByCollisions(dayEvents).map((group, i) =>
                    group.length === 1 ? (
                      <WeekEvent
                        key={group[0].id}
                        event={group[0]}
                        position={calculateAbsolutePosition(
                          group[0].startTime,
                          group[0].endTime
                        )}
                      />
                    ) : (
                      <WeekMultipleEvent
                        key={`group-${day.toISOString()}-${i}`}
                        eventGroup={group}
                        groupStartTime={getGroupTimeRange(group).startTime}
                        groupEndTime={getGroupTimeRange(group).endTime}
                      />
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeEvent ? (
          <div style={{ cursor: "grabbing" }}>
            <WeekEventCard
              event={activeEvent}
              isDragging
              hideContextMenu
              className="h-full w-full shadow-2xl"
              style={{
                height: calculateAbsolutePosition(
                  activeEvent.startTime,
                  activeEvent.endTime
                ).height,
                width: "200px", // Fixed width for better visibility while dragging
              }}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
