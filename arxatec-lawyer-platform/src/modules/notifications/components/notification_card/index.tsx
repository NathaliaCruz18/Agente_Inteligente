import { CalendarClock, XIcon } from "lucide-react";
import type { Notification } from "@/types";
import { NOTIFICATIONS_QUERY_KEY } from "@/modules/notifications/constants";
import { NotificationType } from "../notification_type";
import { format, isValid } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "arxatec-ui";
import { deleteNotification } from "../../services";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface Props {
  notification: Notification;
}

export const NotificationCard: React.FC<Props> = ({ notification }) => {
  const queryClient = useQueryClient();

  const rawCreatedAt =
    notification.created_at instanceof Date
      ? notification.created_at
      : new Date(notification.created_at);

  const createdAt = isValid(rawCreatedAt) ? rawCreatedAt : new Date();

  const { mutateAsync: deleteNotificationMutation, isPending } = useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
    onError: (error) => {
      toast.error("Error al eliminar la notificación", {
        description: error.message,
      });
    },
  });

  const handleDelete = () => {
    toast.promise(deleteNotificationMutation(notification.id), {
      loading: "Eliminando notificación...",
      success: "Notificación eliminada correctamente.",
      error: "Error al eliminar la notificación",
    });
  };

  return (
    <div className="group flex items-start gap-3 border border-transparent px-2 py-2 transition-all duration-200 hover:bg-accent/30">
      <NotificationType type={notification.type} />

      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 ">
            <h2 className="min-w-0 flex-1 text-sm font-medium text-foreground">
              {notification.title}
            </h2>

            <p className="line-clamp-2 text-sm leading-5 text-muted-foreground">
              {notification.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-2">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-3 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {format(createdAt, "dd 'de' MMMM 'del' yyyy 'a las' HH:mm", {
                    locale: es,
                  })}
                </span>
              </span>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleDelete}
            disabled={isPending}
            className="size-6 shrink-0 opacity-100 transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
            aria-label="Eliminar notificación"
            type="button"
          >
            <XIcon className="size-3 text-foreground" />
          </Button>
        </div>
      </div>
    </div>
  );
};
