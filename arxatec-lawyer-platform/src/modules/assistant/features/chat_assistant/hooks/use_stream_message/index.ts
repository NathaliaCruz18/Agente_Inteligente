import { toast } from "sonner";
import { sendAssistantMessage } from "../../services";
import { useChatAssistant } from "../../context";
import { mapSearchLegalDocumentsPayloadToCategories } from "../../components/messages/components/sources_panel/map_stream_payload";

interface StreamMessageParams {
  conversationId: string;
  assistantMessageId: string;
  content: string;
  caseId?: string | null;
  selectedFiles?: File[];
  existingFileIds?: string[];
  workspaceId: string;
}

export const useStreamMessage = () => {
  const {
    updateOptimisticMessagesForId,
    setConversationGenerating,
    setAbortController,
    setLegalSourcesCategories,
  } = useChatAssistant();

  const streamMessage = async ({
    conversationId,
    assistantMessageId,
    content,
    caseId,
    selectedFiles,
    existingFileIds,
    workspaceId,
  }: StreamMessageParams): Promise<void> => {
    setConversationGenerating(conversationId, true);

    const controller = new AbortController();
    setAbortController(controller);

    setLegalSourcesCategories([]);

    let isFirstChunk = true;
    try {
      await sendAssistantMessage(
        workspaceId,
        conversationId,
        content,
        caseId || undefined,
        selectedFiles,
        (chunk) => {
          const currentIsFirst = isFirstChunk;
          if (currentIsFirst) isFirstChunk = false;

          updateOptimisticMessagesForId(conversationId, (prev) =>
            prev.map((msg) => {
              if (msg.id !== assistantMessageId) return msg;
              const newContent = currentIsFirst
                ? chunk
                : msg.content === "Pensando..."
                ? chunk
                : msg.content + chunk;
              return { ...msg, content: newContent };
            })
          );
        },
        controller.signal,
        existingFileIds,
        (payload) => {
          setLegalSourcesCategories(
            mapSearchLegalDocumentsPayloadToCategories(payload)
          );
        }
      );
    } catch (error) {
      const streamError = error as Error & { _streamErrorHandled?: boolean };

      if (streamError.name === "AbortError") {
        streamError._streamErrorHandled = true;
        updateOptimisticMessagesForId(conversationId, (prev) =>
          prev.filter(
            (msg) =>
              !(msg.id === assistantMessageId && msg.content === "Pensando...")
          )
        );
      } else {
        console.error("[assistant] Error en stream", error);
        updateOptimisticMessagesForId(conversationId, []);
        toast.error("Sucedió un error al enviar el mensaje", {
          description:
            "Intenta nuevamente dentro de unos minutos. Si el problema persiste, contacta a soporte.",
        });
        streamError._streamErrorHandled = true;
      }
      throw streamError;
    } finally {
      setConversationGenerating(conversationId, false);
      setAbortController(null);
    }
  };

  return { streamMessage };
};
