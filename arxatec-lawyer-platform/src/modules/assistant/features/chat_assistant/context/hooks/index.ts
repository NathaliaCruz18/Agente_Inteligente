import { useContext } from "react";
import { ChatAssistantContext } from "../context";

export const useChatAssistant = () => {
  const context = useContext(ChatAssistantContext);

  if (context === undefined) {
    throw new Error(
      "useChatAssistant debe ser usado dentro de un ChatAssistantProvider"
    );
  }

  return context;
};
