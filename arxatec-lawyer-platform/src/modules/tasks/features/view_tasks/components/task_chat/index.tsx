import { ScrollArea, Skeleton, StatusMessage } from "arxatec-ui";
import { SendMessage } from "./components/send_message";
import { Message } from "./components/message";
import { getTaskChatHistory, deleteTaskMessage } from "./services";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTasksParams } from "@/modules/tasks/hooks";
import { useEffect, useRef, useCallback } from "react";
import { socket } from "@/services/socket";
import { useUserStore } from "@/store";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { MessageCircleMore, MessageCircleX } from "lucide-react";
import { toast } from "sonner";
import type { TaskMessage } from "./types";

interface Props {
  taskId: string;
}

type ChatData = Record<string, TaskMessage[]>;

export const TaskChat: React.FC<Props> = ({ taskId }) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const { user } = useUserStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data, isPending, isError } = useQuery({
    queryKey: ["task-messages", taskId],
    queryFn: () => getTaskChatHistory(workspaceId!, taskId),
    enabled: !!taskId,
  });

  const scrollToBottom = useCallback(
    (behavior: "smooth" | "auto" = "smooth") => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior });
      }
    },
    []
  );

  const updateCache = useCallback(
    (updater: (old: ChatData) => ChatData) => {
      queryClient.setQueryData<ChatData>(["task-messages", taskId], (old) => {
        const result = updater(old || {});
        return { ...result };
      });
    },
    [queryClient, taskId]
  );

  useEffect(() => {
    if (!taskId) return;

    const joinTaskChannel = () => {
      socket.emit("join_task_channel", taskId);
    };

    const onConnect = () => {
      joinTaskChannel();
    };

    const onNewMessage = (message: TaskMessage) => {
      if (message.task_id !== taskId) return;
      updateCache((oldData) => {
        const dateKey = formatDate(new Date(message.created_at), "yyyy-MM-dd");
        const updated = { ...oldData };
        if (updated[dateKey]) {
          if (!updated[dateKey].some((m) => m.id === message.id)) {
            updated[dateKey] = [...updated[dateKey], message];
          }
        } else {
          updated[dateKey] = [message];
        }
        return updated;
      });
      setTimeout(() => scrollToBottom("smooth"), 100);
    };

    const onUpdateMessage = (message: TaskMessage) => {
      if (message.task_id !== taskId) return;
      updateCache((oldData) => {
        const dateKey = formatDate(new Date(message.created_at), "yyyy-MM-dd");
        if (!oldData[dateKey]) return oldData;
        const updated = { ...oldData };
        updated[dateKey] = updated[dateKey].map((m) =>
          m.id === message.id ? message : m
        );
        return updated;
      });
    };

    const onDeleteMessage = ({ messageId }: { messageId: string }) => {
      updateCache((oldData) => {
        const updated = { ...oldData };
        Object.keys(updated).forEach((date) => {
          if (updated[date].some((m) => m.id === messageId)) {
            updated[date] = updated[date].filter((m) => m.id !== messageId);
            if (updated[date].length === 0) {
              delete updated[date];
            }
          }
        });
        return updated;
      });
    };

    socket.on("connect", onConnect);
    socket.on("TASK_NEW_MESSAGE", onNewMessage);
    socket.on("TASK_UPDATE_MESSAGE", onUpdateMessage);
    socket.on("TASK_DELETE_MESSAGE", onDeleteMessage);

    if (socket.connected) {
      joinTaskChannel();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("TASK_NEW_MESSAGE", onNewMessage);
      socket.off("TASK_UPDATE_MESSAGE", onUpdateMessage);
      socket.off("TASK_DELETE_MESSAGE", onDeleteMessage);
    };
  }, [taskId, updateCache, scrollToBottom]);

  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      scrollToBottom("auto");
    }
  }, [data, scrollToBottom]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const openPopover = document.querySelector(
        '[data-state="open"][data-slot="popover-content"]'
      );
      if (!openPopover?.contains(e.target as Node)) return;
      e.preventDefault();
      e.stopPropagation();
      const viewport = openPopover.querySelector(
        '[data-slot="scroll-area-viewport"]'
      ) as HTMLElement | null;
      if (viewport) viewport.scrollTop += e.deltaY;
    };
    document.addEventListener("wheel", onWheel, { capture: true });
    return () =>
      document.removeEventListener("wheel", onWheel, { capture: true });
  }, []);

  const handleDelete = async (messageId: string) => {
    try {
      await deleteTaskMessage(workspaceId!, messageId);
      toast.success("Mensaje eliminado");

      updateCache((oldData) => {
        const updated = { ...oldData };
        Object.keys(updated).forEach((date) => {
          if (updated[date].some((m) => m.id === messageId)) {
            updated[date] = updated[date].filter((m) => m.id !== messageId);
            if (updated[date].length === 0) {
              delete updated[date];
            }
          }
        });
        return updated;
      });
    } catch {
      toast.error("Error al eliminar el mensaje");
    }
  };

  if (isPending) return <Skeleton className="w-full h-125" />;

  if (isError) {
    return (
      <StatusMessage
        title="Error al cargar los mensajes"
        description="Intenta nuevamente."
        color="rose"
        icon={MessageCircleX}
      />
    );
  }

  const groupedMessages = (data || {}) as unknown as ChatData;

  return (
    <div className="flex flex-col h-full min-h-0 relative w-full">
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col w-full">
        {Object.keys(groupedMessages).length === 0 ? (
          <div className="w-full h-full min-h-0 p-4">
            <StatusMessage
              title="No se encontraron comentarios en esta tarea"
              description="Sé el primero en comentar en esta tarea."
              color="white"
              icon={MessageCircleMore}
              classNameCard="w-full h-full flex flex-col items-center justify-center"
              classNameTitle="text-center"
              classNameDescription="text-center"
            />
          </div>
        ) : (
          <ScrollArea className="flex-1 min-h-0 px-4">
            <div className="space-y-4 pb-2">
              {Object.entries(groupedMessages).map(([date, dateMessages]) => (
                <div key={date}>
                  <div className="flex items-center gap-4 py-2 mt-2">
                    <span className="w-full h-px bg-border flex-1"></span>
                    <p className="text-xs text-muted-foreground text-center uppercase tracking-wider">
                      {formatDate(new Date(date), "dd 'de' MMMM", {
                        locale: es,
                      })}
                    </p>
                    <span className="w-full h-px bg-border flex-1"></span>
                  </div>

                  <div className="space-y-3">
                    {(() => {
                      const groups: TaskMessage[][] = [];
                      let currentGroup: TaskMessage[] = [];
                      dateMessages.forEach((message) => {
                        if (
                          currentGroup.length === 0 ||
                          currentGroup[0].sent_by === message.sent_by
                        ) {
                          currentGroup.push(message);
                        } else {
                          groups.push(currentGroup);
                          currentGroup = [message];
                        }
                      });
                      if (currentGroup.length > 0) groups.push(currentGroup);

                      return groups.map((group) => {
                        const first = group[0];
                        return (
                          <div key={first.id} className="flex flex-col w-full">
                            <div className="flex items-baseline gap-2 mb-1.5 px-1">
                              <span className="text-sm font-medium text-foreground">
                                {first.sent_name}
                              </span>
                              <span className="text-sm text-muted-foreground font-normal">
                                {formatDate(
                                  new Date(first.created_at),
                                  "HH:mm",
                                  { locale: es }
                                )}
                              </span>
                            </div>
                            <div className="rounded-md bg-card p-1.5 space-y-0.5">
                              {group.map((message) => (
                                <Message
                                  key={message.id}
                                  message={message}
                                  isMe={message.sent_by === user?.id}
                                  workspaceId={workspaceId!}
                                  taskId={taskId}
                                  onDelete={handleDelete}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        )}
      </div>
      <div className="px-4 pb-4 mt-auto sticky bottom-0 z-10">
        <SendMessage taskId={taskId} />
      </div>
    </div>
  );
};
