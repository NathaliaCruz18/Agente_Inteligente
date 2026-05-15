import { useState, useEffect, useMemo, useCallback } from "react";
import type { AssistantMessage } from "@/types";
import { mergeMessages } from "../../utilities";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { useConversationState } from "../use_conversation_state";
import { useChatQueries } from "../use_chat_queries";
import type { SourceCategory } from "../../components/messages/components/sources_panel/types";

export const useChatLogic = () => {
  const { assistantId } = useAssistantParams();
  const [conversationId, setConversationId] = useState<string | null>(null);

  useEffect(() => {
    if (!assistantId || assistantId.toLowerCase() === "nuevo") {
      setConversationId(null);
    } else {
      setConversationId(assistantId);
    }
  }, [assistantId]);

  const conversationState = useConversationState(conversationId);
  const queries = useChatQueries(conversationId);
  const [sourcesPanelOpen, setSourcesPanelOpen] = useState(false);
  const openSourcesPanel = useCallback(() => setSourcesPanelOpen(true), []);
  const closeSourcesPanel = useCallback(() => setSourcesPanelOpen(false), []);
  const [legalSourcesCategories, setLegalSourcesCategories] = useState<
    SourceCategory[]
  >([]);

  useEffect(() => {
    setLegalSourcesCategories([]);
  }, [conversationId]);

  const messages = useMemo(() => {
    const transformedMessages: AssistantMessage[] = (
      queries.messagesData ?? []
    ).map((item) => ({
      id: item.id,
      case_id: item.case_id,
      content: item.content,
      sent_by: item.role,
      created_at: new Date(item.created_at),
      message_files: item.message_files,
      message_references: item.message_references,
    }));

    return mergeMessages(
      transformedMessages,
      conversationState.optimisticMessages
    );
  }, [queries.messagesData, conversationState.optimisticMessages]);

  const conversationTitle = useMemo(() => {
    if (queries.isLoadingConversation) return "Cargando conversación...";
    if (queries.isErrorConversation) return "Error al cargar la conversación";
    if (queries.conversation)
      return queries.conversation.title ?? "Nueva consulta";
    return null;
  }, [
    queries.conversation,
    queries.isLoadingConversation,
    queries.isErrorConversation,
  ]);

  return {
    messages,
    onRefetch: queries.refetch,
    conversationId,
    setConversationId,
    onOptimisticMessage: conversationState.onOptimisticMessage,
    optimisticMessages: conversationState.optimisticMessages,
    conversation: queries.conversation,
    isLoadingConversation: queries.isLoadingConversation,
    isErrorConversation: queries.isErrorConversation,
    conversationTitle,
    updateOptimisticMessagesForId:
      conversationState.updateOptimisticMessagesForId,
    moveOptimisticMessages: conversationState.moveOptimisticMessages,
    isGenerating: conversationState.isGenerating,
    setConversationGenerating: conversationState.setConversationGenerating,
    isLoadingMessages: queries.isLoadingMessages,
    isErrorMessages: queries.isErrorMessages,
    abortController: conversationState.abortController,
    setAbortController: conversationState.setAbortController,
    stopGenerating: conversationState.stopGenerating,
    sourcesPanelOpen,
    openSourcesPanel,
    closeSourcesPanel,
    legalSourcesCategories,
    setLegalSourcesCategories,
  };
};
