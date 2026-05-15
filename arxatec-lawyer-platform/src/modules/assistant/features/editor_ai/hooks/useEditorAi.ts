import { useState, useRef } from "react";
import { type Editor } from "arxatec-ui";
import { sendEditorAiCommand } from "../services";

export const useEditorAi = (_editor: Editor | null, workspaceId?: string) => {
  const [isDocumentAiModalOpen, setIsDocumentAiModalOpen] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleDocumentAiCommand = async (
    prompt: string,
    fullContent: string,
    history: { role: "user" | "assistant"; content: string }[] = [],
    conversationId?: string,
  ): Promise<string> => {
    if (!workspaceId) {
      throw new Error("Workspace ID no disponible.");
    }

    let response = "";
    await sendEditorAiCommand(
      workspaceId,
      {
        mode: "chat",
        prompt,
        content: fullContent,
        history,
        conversation_id: conversationId,
      },
      (chunk) => {
        response += chunk;
      },
    );

    return response;
  };

  const handleCancelAi = () => {
    abortControllerRef.current?.abort();
  };

  return {
    isDocumentAiModalOpen,
    setIsDocumentAiModalOpen,
    handleDocumentAiCommand,
    handleCancelAi,
  };
};
