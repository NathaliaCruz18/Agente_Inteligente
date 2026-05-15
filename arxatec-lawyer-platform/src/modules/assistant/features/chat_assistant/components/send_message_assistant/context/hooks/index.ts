import { useContext } from "react";
import { SendMessageAssistantContext } from "../context";

export const useSendMessageAssistantContext = () => {
  const context = useContext(SendMessageAssistantContext);

  if (!context) {
    throw new Error(
      "useSendMessageAssistantContext debe usarse dentro de SendMessageAssistantProvider"
    );
  }

  return context;
};
