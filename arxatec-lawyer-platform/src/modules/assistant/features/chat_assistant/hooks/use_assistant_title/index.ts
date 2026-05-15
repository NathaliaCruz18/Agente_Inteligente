import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTitle } from "@/hooks";
import { useChatAssistant } from "../../context";

export const useAssistantTitle = () => {
  const { conversationTitle, conversationId } = useChatAssistant();
  const { changeTitle } = useTitle();
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.includes("/asistente/")) {
      if (pathname.includes("/asistente/nuevo") || !conversationId) {
        changeTitle("Nueva consulta - Arxatec");
      } else {
        changeTitle(`${conversationTitle} - Arxatec`);
      }
    }
  }, [conversationTitle, conversationId, pathname, changeTitle]);
};
