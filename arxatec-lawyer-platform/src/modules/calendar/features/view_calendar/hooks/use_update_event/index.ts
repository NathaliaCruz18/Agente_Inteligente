import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateEvent } from "../../services";
import type { UpdateEventRequest } from "../../types";
import { useCalendarParams } from "@/modules/calendar/hooks";

export const useUpdateEvent = (
  id: string,
  onClose: () => void,
  onReset: () => void
) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useCalendarParams();

  return useMutation({
    mutationFn: (data: UpdateEventRequest) =>
      updateEvent(workspaceId!, id, data),
    onSuccess: () => {
      toast.success("Evento actualizado correctamente");
      onClose();
      onReset();
      queryClient.invalidateQueries({ queryKey: ["case-events"] });
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      queryClient.invalidateQueries({ queryKey: ["soon-events"] });
      queryClient.invalidateQueries({ queryKey: ["event-detail", id] });
    },
    onError: (error: Error) => {
      toast.error("Error al actualizar evento", { description: error.message });
    },
  });
};
