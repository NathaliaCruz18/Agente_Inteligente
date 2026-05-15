import { useState, useCallback, useMemo } from "react";
import type { AssistantMessage } from "@/types";

export type ConversationState = {
  optimisticMessages: AssistantMessage[];
  isGenerating?: boolean;
};

export const useConversationState = (conversationId: string | null) => {
  const [conversationsState, setConversationsState] = useState<
    Record<string, ConversationState>
  >({});
  const [abortController, setAbortController] =
    useState<AbortController | null>(null);

  const updateOptimisticMessagesForId = useCallback(
    (targetId: string, action: React.SetStateAction<AssistantMessage[]>) => {
      setConversationsState((prev) => {
        const currentState = prev[targetId] || { optimisticMessages: [] };
        const newMessages =
          typeof action === "function"
            ? action(currentState.optimisticMessages)
            : action;
        return {
          ...prev,
          [targetId]: { ...currentState, optimisticMessages: newMessages },
        };
      });
    },
    [],
  );

  const moveOptimisticMessages = useCallback(
    (fromId: string, toId: string) => {
      setConversationsState((prev) => {
        const fromState = prev[fromId];
        if (!fromState) return prev;
        return {
          ...prev,
          [fromId]: { ...fromState, optimisticMessages: [] },
          [toId]: {
            ...(prev[toId] || {}),
            optimisticMessages: [
              ...(prev[toId]?.optimisticMessages || []),
              ...fromState.optimisticMessages,
            ],
            isGenerating: prev[toId]?.isGenerating || fromState.isGenerating,
          },
        };
      });
    },
    [],
  );

  const setConversationGenerating = useCallback(
    (targetId: string, isGenerating: boolean) => {
      setConversationsState((prev) => {
        const currentState = prev[targetId] || { optimisticMessages: [] };
        if (currentState.isGenerating === isGenerating) return prev;
        return {
          ...prev,
          [targetId]: { ...currentState, isGenerating },
        };
      });
    },
    [],
  );

  const stopGenerating = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
  }, [abortController]);

  const optimisticMessages = useMemo(() => {
    const key = conversationId || "nuevo";
    return conversationsState[key]?.optimisticMessages || [];
  }, [conversationId, conversationsState]);

  const isGenerating = useMemo(() => {
    const key = conversationId || "nuevo";
    return conversationsState[key]?.isGenerating || false;
  }, [conversationId, conversationsState]);

  const onOptimisticMessage = useCallback(
    (action: React.SetStateAction<AssistantMessage[]>) => {
      const key = conversationId || "nuevo";
      updateOptimisticMessagesForId(key, action);
    },
    [conversationId, updateOptimisticMessagesForId],
  );

  return {
    optimisticMessages,
    isGenerating,
    onOptimisticMessage,
    updateOptimisticMessagesForId,
    moveOptimisticMessages,
    setConversationGenerating,
    abortController,
    setAbortController,
    stopGenerating,
  };
};
