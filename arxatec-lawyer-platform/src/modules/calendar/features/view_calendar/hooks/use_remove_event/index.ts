import { toast } from "sonner";
import { deleteEvent } from "../../services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCalendarParams } from "@/modules/calendar/hooks";

export const useRemoveEvent = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useCalendarParams();
  const { mutateAsync: deleteEventMutation, isPending } = useMutation({
    mutationFn: (id: string) => deleteEvent(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case-events"] });
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      queryClient.invalidateQueries({ queryKey: ["soon-events"] });
    },
    onError: (error) => {
      toast.error("Error al eliminar evento.", {
        description: error.message,
      });
    },
  });

  const handleRemoveEvent = (id: string) => {
    toast.promise(deleteEventMutation(id), {
      loading: "Eliminando evento...",
      success: "Evento eliminado correctamente.",
    });
  };

  return { handleRemoveEvent, isPending };
};
