import type { AssistantMessage } from "@/types";
import type { GetConversationResponse } from "../../types";
import type { SourceCategory } from "../../components/messages/components/sources_panel/types";

export interface ChatAssistantContextValue {
  messages: AssistantMessage[];
  onRefetch: () => Promise<unknown>;
  conversationId: string | null;
  setConversationId: React.Dispatch<React.SetStateAction<string | null>>;
  onOptimisticMessage: React.Dispatch<React.SetStateAction<AssistantMessage[]>>;
  optimisticMessages: AssistantMessage[];
  conversation?: GetConversationResponse;
  isLoadingConversation?: boolean;
  isErrorConversation?: boolean;
  conversationTitle: string | null;
  updateOptimisticMessagesForId: (
    targetId: string,
    action: React.SetStateAction<AssistantMessage[]>
  ) => void;
  moveOptimisticMessages: (fromId: string, toId: string) => void;
  isGenerating: boolean;
  setConversationGenerating: (id: string, isGenerating: boolean) => void;
  isLoadingMessages: boolean;
  isErrorMessages: boolean;
  setAbortController: React.Dispatch<
    React.SetStateAction<AbortController | null>
  >;
  stopGenerating: () => void;
  sourcesPanelOpen: boolean;
  openSourcesPanel: () => void;
  closeSourcesPanel: () => void;
  legalSourcesCategories: SourceCategory[];
  setLegalSourcesCategories: React.Dispatch<
    React.SetStateAction<SourceCategory[]>
  >;
}
