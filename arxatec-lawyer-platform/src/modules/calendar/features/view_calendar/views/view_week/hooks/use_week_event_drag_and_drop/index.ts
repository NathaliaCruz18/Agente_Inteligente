import {
  useSensors,
  useSensor,
  PointerSensor,
  KeyboardSensor,
} from "@dnd-kit/core";
import { timeToMinutes, slotToTime } from "../../utils";
import type { DragEndEvent } from "@dnd-kit/core";
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import type {
  CalendarEvent,
  UpdateEventDurationRequest,
} from "../../../../types";
import { updateEventDuration } from "../../../../services";
import { useCalendarParams } from "@/modules/calendar/hooks";

interface PendingUpdate {
  eventId: string;
  newStartTime: string;
  newEndTime: string;
  date: string;
}

const buildUtcIsoFromDateAndTime = (date: string, time: string): string => {
  const normalizedDate = date.split("T")[0];
  const [hours = "00", minutes = "00"] = time.split(":");
  // Se envía la hora seleccionada tal cual (wall clock).
  // El backend la reinterpreta en el timezone del usuario y la convierte a UTC.
  return `${normalizedDate}T${hours}:${minutes}:00.000Z`;
};

export const useWeekEventDragAndDrop = (
  events: CalendarEvent[],
  setEvents: (updater: (prev: CalendarEvent[]) => CalendarEvent[]) => void
) => {
  const { workspaceId } = useCalendarParams();
  const [oldEvent, setOldEvent] = useState<CalendarEvent | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdate | null>(
    null
  );

  const { mutateAsync } = useMutation({
    mutationFn: ({
      id,
      updateEventDurationRequest,
    }: {
      id: string;
      updateEventDurationRequest: UpdateEventDurationRequest;
    }) => updateEventDuration(workspaceId!, id, updateEventDurationRequest),
    onSuccess: () => {
      setOldEvent(null);
    },
    onError: () => {
      if (!oldEvent) return;

      // Revert changes on error
      setEvents((prev: CalendarEvent[]) =>
        prev.map((e) =>
          e.id === oldEvent.id
            ? {
                ...e,
                startTime: oldEvent.startTime,
                endTime: oldEvent.endTime,
                date: oldEvent.date,
              }
            : e
        )
      );
      setOldEvent(null);
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const calculateNewEndTime = useCallback(
    (startTime: string, durationMinutes: number): string => {
      const startMins = timeToMinutes(startTime);
      const endMins = startMins + durationMinutes;
      return `${Math.floor(endMins / 60)
        .toString()
        .padStart(2, "0")}:${(endMins % 60).toString().padStart(2, "0")}`;
    },
    []
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const draggedEventId = active.id as string;
      // Parse the over.id which is in format "date::slotIndex"
      const overId = over.id as string;
      const [dateStr, slotIndexStr] = overId.split("::");

      if (!dateStr || !slotIndexStr) return;

      const targetSlot = parseInt(slotIndexStr);
      const draggedEvent = events.find((e) => e.id === draggedEventId);
      if (!draggedEvent) return;

      const duration =
        timeToMinutes(draggedEvent.endTime) -
        timeToMinutes(draggedEvent.startTime);

      const newStartTime = slotToTime(targetSlot);
      const newEndTime = calculateNewEndTime(newStartTime, duration);

      // Check if time OR date changed
      if (
        newStartTime === draggedEvent.startTime &&
        newEndTime === draggedEvent.endTime &&
        dateStr === draggedEvent.date.slice(0, 10)
      ) {
        return;
      }

      setOldEvent(draggedEvent);

      setPendingUpdate({
        eventId: draggedEventId,
        newStartTime,
        newEndTime,
        date: dateStr,
      });
    },
    [events, calculateNewEndTime]
  );

  const confirmUpdate = useCallback(async () => {
    if (!pendingUpdate) return;

    const updateData = { ...pendingUpdate };

    // Close modal immediately
    setPendingUpdate(null);

    // Optimistic UI update
    setEvents((prev: CalendarEvent[]) =>
      prev.map((e) =>
        e.id === updateData.eventId
          ? {
              ...e,
              startTime: updateData.newStartTime,
              endTime: updateData.newEndTime,
              date: updateData.date,
            }
          : e
      )
    );

    const startDate = buildUtcIsoFromDateAndTime(
      updateData.date,
      updateData.newStartTime
    );
    const endDate = buildUtcIsoFromDateAndTime(
      updateData.date,
      updateData.newEndTime
    );

    toast.promise(
      mutateAsync({
        id: updateData.eventId,
        updateEventDurationRequest: {
          start_date: startDate,
          end_date: endDate,
        },
      }),
      {
        loading: "Actualizando evento...",
        success: "Evento actualizado correctamente.",
        error: "Error al actualizar evento.",
      }
    );
  }, [pendingUpdate, setEvents, mutateAsync]);

  const cancelUpdate = useCallback(() => {
    setPendingUpdate(null);
    setOldEvent(null);
  }, []);

  return {
    sensors,
    handleDragEnd,
    pendingUpdate,
    confirmUpdate,
    cancelUpdate,
  };
};
