import { useEffect, useState, type ReactNode } from "react";
import { FilePreviewAssistantContext } from "../context";
import type { AssistantState, FilePreviewAssistantContextValue } from "../types";

interface Props {
  children: ReactNode;
  open: boolean;
  fileId: string;
}

export const FilePreviewAssistantProvider: React.FC<Props> = ({
  children,
  open,
  fileId,
}) => {
  const [assistant, setAssistant] = useState<AssistantState>(null);

  useEffect(() => {
    if (!open) {
      setAssistant(null);
      return;
    }
    setAssistant(false);
  }, [open, fileId]);

  const value: FilePreviewAssistantContextValue = {
    assistant,
    setAssistant,
  };

  return (
    <FilePreviewAssistantContext.Provider value={value}>
      {children}
    </FilePreviewAssistantContext.Provider>
  );
};

