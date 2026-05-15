import { useRef, useEffect, useState } from "react";
import { Message, SendMessageAssistant } from "..";
import { HeaderMessages, SourcesPanel } from "./components";
import { useChatAssistant } from "../../context";
import { Skeleton, StatusMessage } from "arxatec-ui";
import { AlertCircle } from "lucide-react";
import { MessageAssistant } from "../message_assistant";

export const Messages = () => {
  const {
    messages,
    conversationId,
    isLoadingMessages,
    isErrorMessages,
    sourcesPanelOpen,
    closeSourcesPanel,
    legalSourcesCategories,
  } = useChatAssistant();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [enableSourcesTransition, setEnableSourcesTransition] = useState(false);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setEnableSourcesTransition(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (isLoadingMessages) {
    return (
      <div className="h-full overflow-y-auto flex flex-col">
        <HeaderMessages conversationId={conversationId!} />
        <div className="pt-2 w-full max-w-3xl mx-auto px-4 flex-1 mb-36 space-y-4">
          <Skeleton className="h-16 w-3/4 rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-16 w-2/3 rounded-lg ml-auto" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
        <div className="sticky bottom-0 left-0 right-0 p-8 z-10 h-fit bg-linear-to-t from-background to-transparent pt-12">
          <div className="max-w-3xl mx-auto">
            <Skeleton className="h-12 w-full rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (isErrorMessages) {
    return (
      <div className="h-full overflow-y-auto flex flex-col">
        <HeaderMessages conversationId={conversationId!} />
        <div className="pt-4 w-full max-w-3xl mx-auto px-4 flex-1 mb-36">
          <StatusMessage
            title="Error al cargar mensajes"
            description="No se pudieron obtener los mensajes de esta conversación, posiblemente esta conversación no exista. Por favor, intenta nuevamente o crea una nueva conversación."
            color="rose"
            icon={AlertCircle}
          />
        </div>

        <div className="sticky bottom-0 left-0 right-0 p-8 z-10 h-fit bg-linear-to-t from-background to-transparent pt-12">
          <div className="max-w-3xl mx-auto">
            <SendMessageAssistant />
          </div>
        </div>
      </div>
    );
  }

  const chatColumn = (
    <div
      ref={scrollContainerRef}
      className="h-full min-h-0 overflow-y-auto flex flex-col scroll-smooth"
    >
      <HeaderMessages conversationId={conversationId!} />
      <div className="pt-2 w-full max-w-3xl mx-auto px-4 flex-1">
        {messages.map((message) =>
          message.sent_by === "assistant" ? (
            <MessageAssistant key={message.id} content={message.content} />
          ) : (
            <Message
              key={message.id}
              content={message.content}
              messageFiles={message.message_files}
            />
          )
        )}
      </div>
      <div className="sticky bottom-0 left-0 right-0 p-8 pb-10 z-10 h-fit bg-linear-to-t from-background to-transparent pt-12">
        <div className="max-w-3xl mx-auto">
          <SendMessageAssistant />
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="grid h-full w-full min-h-0 motion-reduce:transition-none"
      style={{
        gridTemplateColumns: sourcesPanelOpen
          ? "minmax(0, 1fr) min(100%, 22rem)"
          : "minmax(0, 1fr) 0fr",
        transition: enableSourcesTransition
          ? "grid-template-columns 300ms ease-out"
          : "none",
      }}
    >
      <div className="min-w-0 h-full min-h-0 overflow-hidden">
        {chatColumn}
      </div>
      <div
        className="h-full min-h-0 overflow-hidden"
        aria-hidden={!sourcesPanelOpen}
      >
        <div className="h-full w-[22rem] max-w-full">
          <SourcesPanel
            categories={legalSourcesCategories}
            onClose={closeSourcesPanel}
          />
        </div>
      </div>
    </div>
  );
};
