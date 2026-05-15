import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { AssistantMessage, AssistantMessageFile } from "@/types";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { useChatAssistant } from "../../context";
import type { AssistantWorkspaceFileRef } from "../../components/send_message_assistant/context/types";
import { useCreateConversation } from "../use_create_conversation";
import { useStreamMessage } from "../use_stream_message";
import { useUpdateTitle } from "../use_update_title";

export const useSendMessage = () => {
  const { workspaceId } = useAssistantParams();
  const {
    onOptimisticMessage,
    conversationId,
    updateOptimisticMessagesForId,
    isGenerating: contextIsGenerating,
    stopGenerating: contextStopGenerating,
  } = useChatAssistant();
  const queryClient = useQueryClient();
  const { ensureConversation } = useCreateConversation();
  const { streamMessage } = useStreamMessage();
  const { trackSendAndMaybeUpdateTitle } = useUpdateTitle();

  const { mutate, isPending: mutationIsPending } = useMutation({
    mutationFn: async ({
      content,
      assistantMessageId,
      caseId,
      selectedFiles,
      existingFileIds,
    }: {
      content: string;
      assistantMessageId: string;
      caseId?: string | null;
      selectedFiles?: File[];
      existingFileIds?: string[];
    }) => {
      const resolvedId = await ensureConversation(conversationId);

      await streamMessage({
        conversationId: resolvedId,
        assistantMessageId,
        content,
        caseId,
        selectedFiles,
        existingFileIds,
        workspaceId: workspaceId!,
      });

      updateOptimisticMessagesForId(resolvedId, []);
      queryClient.invalidateQueries({
        queryKey: ["assistant-messages", resolvedId],
      });
      trackSendAndMaybeUpdateTitle(resolvedId);
    },
  });

  const createOptimisticMessages = (
    content: string,
    selectedFiles: File[] = [],
    workspaceFiles: AssistantWorkspaceFileRef[] = [],
  ): { userMessage: AssistantMessage; assistantMessageId: string } => {
    const optimisticFromWorkspace: AssistantMessageFile[] = workspaceFiles.map(
      (wf) => ({
        file: {
          id: wf.id,
          name: wf.name,
          mime_type: null,
          size: null,
        },
      }),
    );
    const optimisticFromLocal: AssistantMessageFile[] = selectedFiles.map(
      (file) => ({
        local_file: file,
        file: {
          name: file.name,
          mime_type: file.type || "application/octet-stream",
          size: file.size,
        },
      }),
    );
    const optimisticFiles = [...optimisticFromWorkspace, ...optimisticFromLocal];

    const userOptimisticMessage: AssistantMessage = {
      id: `temp-user-${Date.now()}`,
      content,
      sent_by: "lawyer",
      created_at: new Date(),
      message_files: optimisticFiles,
    };

    const assistantMessageId = `temp-thinking-${Date.now()}`;
    const thinkingOptimisticMessage: AssistantMessage = {
      id: assistantMessageId,
      content: "Pensando...",
      sent_by: "assistant",
      created_at: new Date(),
    };

    onOptimisticMessage((prev) => [
      ...prev,
      userOptimisticMessage,
      thinkingOptimisticMessage,
    ]);

    return { userMessage: userOptimisticMessage, assistantMessageId };
  };

  const handleError = (error: Error) => {
    const streamError = error as Error & { _streamErrorHandled?: boolean };
    if (streamError._streamErrorHandled) return;
    console.error("[assistant] Error enviando mensaje (mutation)", error);
    toast.error("Sucedió un error al enviar el mensaje", {
      description:
        "Intenta nuevamente dentro de unos minutos. Si el problema persiste, contacta a soporte.",
    });
  };

  const isPending = mutationIsPending || contextIsGenerating;

  return {
    mutate,
    isPending,
    createOptimisticMessages,
    handleError,
    stopGenerating: contextStopGenerating,
  };
};
