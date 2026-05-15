import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { useDebounce } from "@/hooks";
import { searchConversations } from "@/modules/assistant/features/chat_assistant/services";
import type { ConversationSearchResultItem } from "@/modules/assistant/features/chat_assistant/types";
import { RouteHelpers } from "@/routes/routes";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, MessageSquareText, SearchXIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export interface ConversationSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
}

const SNIPPET_LEN = 100;

const getSnippet = (item: ConversationSearchResultItem) => {
  const raw = item.matches[0]?.content?.trim() ?? "";
  if (raw.length <= SNIPPET_LEN) return raw;
  return `${raw.slice(0, SNIPPET_LEN)}…`;
};

export const ConversationSearchDialog = ({
  open,
  onOpenChange,
  workspaceId,
}: ConversationSearchDialogProps) => {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const debouncedQuery = useDebounce(input.trim(), 400);

  useEffect(() => {
    if (!open) {
      setInput("");
    }
  }, [open]);

  const canSearch = debouncedQuery.length >= 1;

  const {
    data = [],
    isFetching,
    isError,
  } = useQuery({
    queryKey: ["assistant-conversations-search", workspaceId, debouncedQuery],
    queryFn: () => searchConversations(workspaceId, debouncedQuery),
    enabled: open && canSearch,
  });

  const handleSelect = (conversationId: string) => {
    navigate(RouteHelpers.viewAssistantChat(workspaceId, conversationId));
    onOpenChange(false);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buscar conversación"
      description="Escribe para buscar en el contenido de tus conversaciones con el asistente."
      className="sm:max-w-lg"
    >
      <CommandInput
        placeholder="Buscar en conversaciones…"
        value={input}
        onValueChange={setInput}
      />
      <CommandList className="max-h-[min(420px,calc(100vh-220px))] h-full min-h-0">
        {!canSearch && (
          <div className="p-4 w-full h-[300px]">
            <StatusMessage
              title="Escribe al menos un carácter para buscar"
              description="Busca en el contenido de tus conversaciones con el asistente."
              icon={MessageSquareText}
              color="white"
              size="sm"
              classNameCard="w-full h-full flex-col items-center justify-center py-8 px-4"
              classNameIconCard="mx-auto"
              classNameTitle="text-center w-full"
              classNameDescription="text-center w-full max-w-sm"
            />
          </div>
        )}
        {canSearch && isFetching && (
          <div className="flex flex-col gap-3 p-4 w-full h-[300px]">
            <Skeleton className="h-4 w-[85%] rounded-md" />
            <Skeleton className="h-3 w-full rounded-md" />
            <Skeleton className="h-4 w-[70%] rounded-md mt-2" />
            <Skeleton className="h-3 w-[92%] rounded-md" />
            <Skeleton className="h-4 w-[78%] rounded-md mt-2" />
            <Skeleton className="h-3 w-full rounded-md" />
          </div>
        )}
        {canSearch && !isFetching && isError && (
          <div className="p-4 w-full h-[300px]">
            <StatusMessage
              title="No se pudo completar la búsqueda"
              description="Intenta de nuevo."
              icon={AlertCircle}
              color="rose"
              size="sm"
              classNameCard="w-full h-full flex-col items-center justify-center py-8 px-4"
              classNameIconCard="mx-auto"
              classNameTitle="text-center w-full"
              classNameDescription="text-center w-full max-w-sm"
            />
          </div>
        )}
        {canSearch && !isFetching && !isError && data.length === 0 ? (
          <div className="p-4 w-full h-[300px]">
            <StatusMessage
              title="No hay conversaciones que coincidan"
              description="Prueba con otras palabras o revisa la ortografía."
              icon={SearchXIcon}
              color="white"
              size="sm"
              classNameCard="w-full h-full flex-col items-center justify-center py-8 px-4"
              classNameIconCard="mx-auto"
              classNameTitle="text-center w-full"
              classNameDescription="text-center w-full max-w-sm"
            />
          </div>
        ) : null}
        {canSearch && !isFetching && !isError && data.length > 0 ? (
          <CommandGroup heading="Conversaciones">
            {data.map((item) => {
              const label = item.title?.trim() || "Sin título";
              const snippet = getSnippet(item);
              return (
                <CommandItem
                  key={item.conversation_id}
                  value={`${item.conversation_id} ${label} ${snippet} ${input}`}
                  onSelect={() => handleSelect(item.conversation_id)}
                  className="flex flex-col items-stretch gap-0.5 py-2"
                >
                  <span className="font-medium text-sm truncate">{label}</span>
                  {snippet ? (
                    <span className="text-xs text-muted-foreground line-clamp-2 whitespace-normal">
                      {snippet}
                    </span>
                  ) : null}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ) : null}
      </CommandList>
    </CommandDialog>
  );
};
