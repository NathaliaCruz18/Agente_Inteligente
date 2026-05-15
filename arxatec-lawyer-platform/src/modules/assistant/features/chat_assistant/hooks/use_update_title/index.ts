import { useRef, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateConversationTitleWithAI } from "../../services";
import { useAssistantParams } from "@/modules/assistant/hooks";

const TITLE_UPDATE_THRESHOLD = 3;

/**
 * Hook that automatically updates the conversation title using AI
 * after the user has sent a certain number of messages.
 * Fires exactly once per conversation when the threshold is reached.
 */
export const useUpdateTitle = () => {
  const { workspaceId } = useAssistantParams();
  const queryClient = useQueryClient();
  const sendCountRef = useRef<Record<string, number>>({});
  const updatedConversationsRef = useRef<Set<string>>(new Set());

  const { mutate } = useMutation({
    mutationFn: ({ conversationId }: { conversationId: string }) =>
      updateConversationTitleWithAI(workspaceId!, conversationId),
    onSuccess: (_, { conversationId }) => {
      queryClient.invalidateQueries({
        queryKey: ["assistant-conversations", workspaceId],
      });
      queryClient.invalidateQueries({
        queryKey: ["assistant-conversation", conversationId],
      });
    },
    onError: (error) => {
      console.error("[assistant] Error al actualizar el título con IA", error);
    },
  });

  const trackSendAndMaybeUpdateTitle = useCallback(
    (conversationId: string) => {
      if (updatedConversationsRef.current.has(conversationId)) return;

      const current = sendCountRef.current[conversationId] ?? 0;
      const next = current + 1;
      sendCountRef.current[conversationId] = next;

      if (next === TITLE_UPDATE_THRESHOLD) {
        updatedConversationsRef.current.add(conversationId);
        mutate({ conversationId });
      }
    },
    [mutate],
  );

  return { trackSendAndMaybeUpdateTitle };
};
