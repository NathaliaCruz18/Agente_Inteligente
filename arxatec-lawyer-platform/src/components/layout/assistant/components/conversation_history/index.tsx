import {
  AsyncBoundary,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ScrollArea,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { cn } from "@/utilities";
import { useQuery } from "@tanstack/react-query";
import {
  Ellipsis,
  MessageSquare,
  MessageSquareX,
  PenLine,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { getAssistantConversations } from "../../services";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ChangeTitleDialog,
  DeleteConversationDialog,
} from "@/modules/assistant/features/chat_assistant/components";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { RouteHelpers } from "@/routes/routes";
import type { AssistantConversation } from "../../types";

const LoadingState = () => {
  return (
    <div className="space-y-1">
      <Skeleton className="w-full h-7" />
      <Skeleton className="w-full h-7" />
      <Skeleton className="w-full h-7" />
      <Skeleton className="w-full h-7" />
    </div>
  );
};
const ErrorState = () => {
  return (
    <StatusMessage
      title="Error al cargar las conversaciones"
      description="Intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={MessageSquareX}
      size="sm"
    />
  );
};
const EmptyState = () => {
  return (
    <StatusMessage
      title="No hay conversaciones"
      description="Haz click en el botón de nueva consulta para empezar a hablar con el asistente."
      icon={MessageSquare}
      size="sm"
      color="white"
    />
  );
};

export const ConversationHistory = () => {
  const { pathname } = useLocation();
  const { workspaceId } = useAssistantParams();
  const [id, setId] = useState<string | null>(null);
  const [initialTitle, setInitialTitle] = useState<string | null>(null);
  const [openChangeTitle, setOpenChangeTitle] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const {
    data: conversations,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["assistant-conversations", workspaceId],
    queryFn: () => getAssistantConversations(workspaceId!),
    enabled: !!workspaceId,
    initialData: [],
  });
  const navigate = useNavigate();

  const navigateToConversation = (conversationId: string) => {
    navigate(RouteHelpers.viewAssistantChat(workspaceId!, conversationId));
  };
  return (
    <div className="min-h-0 overflow-hidden ">
      <ScrollArea className="h-full">
        <div className="px-2 pb-2 flex flex-col pt-2">
          <AsyncBoundary
            isLoading={isPending}
            isError={isError}
            data={conversations ?? []}
            LoadingComponent={<LoadingState />}
            ErrorComponent={<ErrorState />}
            EmptyComponent={<EmptyState />}
          >
            {(conversations) => (
              <>
                {conversations?.length && conversations.length > 0 && (
                  <p className="text-xs pt-4 text-muted-foreground uppercase tracking-wide mb-2">
                    Mis consultas
                  </p>
                )}
                {conversations.map((conversation: AssistantConversation) => (
                  <div
                    key={conversation.id}
                    className={cn(
                      "relative w-full items-center justify-between group rounded-md",
                      pathname.includes(`/asistente/${conversation.id}`) &&
                        "bg-accent text-accent-foreground"
                    )}
                  >
                    <button
                      onClick={() => navigateToConversation(conversation.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                        pathname.includes(`/asistente/${conversation.id}`)
                          ? " font-medium"
                          : "font-normal"
                      )}
                    >
                      {conversation.title || "Nueva consulta"}
                    </button>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="size-7 group-hover:opacity-100 opacity-0 transition-opacity duration-300"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                          >
                            <Ellipsis className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setOpenChangeTitle(true);
                              setId(conversation.id);
                              setInitialTitle(conversation.title);
                            }}
                          >
                            <PenLine className="size-4" />
                            Editar título
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setOpenDelete(true);
                              setId(conversation.id);
                            }}
                            variant="destructive"
                          >
                            <Trash2 className="size-4" />
                            Eliminar conversación
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </>
            )}
          </AsyncBoundary>
        </div>
      </ScrollArea>
      <ChangeTitleDialog
        open={openChangeTitle}
        setOpen={setOpenChangeTitle}
        id={id ?? ""}
        initialTitle={initialTitle ?? ""}
      />
      <DeleteConversationDialog
        open={openDelete}
        setOpen={setOpenDelete}
        id={id ?? ""}
      />
    </div>
  );
};
