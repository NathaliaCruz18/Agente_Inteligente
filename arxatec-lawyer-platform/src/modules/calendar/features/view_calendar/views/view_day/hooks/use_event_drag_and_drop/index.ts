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
import { combineDateAndTime } from "@/utilities";
import { useCalendarParams } from "@/modules/calendar/hooks";

interface PendingUpdate {
  eventId: string;
  newStartTime: string;
  newEndTime: string;
  date: string;
}

export const useEventDragAndDrop = (
  events: CalendarEvent[],
  setEvents: (updater: (prev: CalendarEvent[]) => CalendarEvent[]) => void
) => {
  const [oldEvent, setOldEvent] = useState<CalendarEvent | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdate | null>(
    null
  );
  const { workspaceId } = useCalendarParams();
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

      // Revertir los cambios en caso de error
      setEvents((prev: CalendarEvent[]) =>
        prev.map((e) =>
          e.id === oldEvent.id
            ? { ...e, startTime: oldEvent.startTime, endTime: oldEvent.endTime }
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
      const targetSlot = parseInt(over.id as string);
      const draggedEvent = events.find((e) => e.id === draggedEventId);
      if (!draggedEvent) return;

      const duration =
        timeToMinutes(draggedEvent.endTime) -
        timeToMinutes(draggedEvent.startTime);

      const newStartTime = slotToTime(targetSlot);
      const newEndTime = calculateNewEndTime(newStartTime, duration);

      // Verificar si realmente cambió la hora
      if (
        newStartTime === draggedEvent.startTime &&
        newEndTime === draggedEvent.endTime
      ) {
        return;
      }

      setOldEvent(draggedEvent);

      setPendingUpdate({
        eventId: draggedEventId,
        newStartTime,
        newEndTime,
        date: draggedEvent.date,
      });
    },
    [events, calculateNewEndTime]
  );

  const confirmUpdate = useCallback(async () => {
    if (!pendingUpdate) return;

    const updateData = { ...pendingUpdate };

    // Cerrar el modal inmediatamente
    setPendingUpdate(null);

    // Actualizar la UI optimísticamente
    setEvents((prev: CalendarEvent[]) =>
      prev.map((e) =>
        e.id === updateData.eventId
          ? {
              ...e,
              startTime: updateData.newStartTime,
              endTime: updateData.newEndTime,
            }
          : e
      )
    );

    const dateReset = new Date(updateData.date);
    dateReset.setHours(0, 0, 0, 0);
    const startDate = combineDateAndTime(
      dateReset.toISOString(),
      updateData.newStartTime
    );
    const endDate = combineDateAndTime(
      dateReset.toISOString(),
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
