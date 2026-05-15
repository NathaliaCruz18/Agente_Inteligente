import type { ReactNode } from "react";
import { ChatAssistantContext } from "../context";
import { useChatLogic } from "../../hooks/use_chat_logic";

interface ChatAssistantProviderProps {
  children: ReactNode;
}

export const ChatAssistantProvider: React.FC<ChatAssistantProviderProps> = ({
  children,
}) => {
  const value = useChatLogic();

  return (
    <ChatAssistantContext.Provider value={value}>
      {children}
    </ChatAssistantContext.Provider>
  );
};
