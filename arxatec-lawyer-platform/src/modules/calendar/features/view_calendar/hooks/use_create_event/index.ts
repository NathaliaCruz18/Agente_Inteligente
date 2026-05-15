import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createEvent } from "../../services";
import type { CreateEventRequest } from "../../types";
import { useCalendarParams } from "@/modules/calendar/hooks";

export const useCreateEvent = (onClose: () => void, onReset: () => void) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useCalendarParams();

  return useMutation({
    mutationFn: (data: CreateEventRequest) => createEvent(workspaceId!, data),
    onSuccess: () => {
      toast.success("Evento creado correctamente");
      onClose();
      onReset();
      queryClient.invalidateQueries({ queryKey: ["case-events"] });
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      queryClient.invalidateQueries({ queryKey: ["soon-events"] });
    },
    onError: (error: Error) => {
      toast.error("Error al crear evento", { description: error.message });
    },
  });
};
