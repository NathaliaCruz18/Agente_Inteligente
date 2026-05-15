import { useQuery } from "@tanstack/react-query";
import { getAssistantMessages, getConversationById } from "../../services";
import { useAssistantParams } from "@/modules/assistant/hooks";

export const useChatQueries = (conversationId: string | null) => {
  const { workspaceId } = useAssistantParams();

  const isValidConversation =
    !!conversationId && conversationId.toLowerCase() !== "nuevo";

  const {
    data: messagesData,
    refetch,
    isPending: isLoadingMessages,
    isError: isErrorMessages,
  } = useQuery({
    queryKey: ["assistant-messages", conversationId],
    queryFn: () => getAssistantMessages(workspaceId!, conversationId!),
    enabled: isValidConversation,
  });

  const {
    data: conversation,
    isPending: isLoadingConversation,
    isError: isErrorConversation,
  } = useQuery({
    queryKey: ["assistant-conversation", conversationId],
    queryFn: () => getConversationById(workspaceId!, conversationId!),
    enabled: isValidConversation,
  });

  return {
    messagesData,
    conversation,
    refetch,
    isLoadingMessages,
    isErrorMessages,
    isLoadingConversation,
    isErrorConversation,
  };
};
