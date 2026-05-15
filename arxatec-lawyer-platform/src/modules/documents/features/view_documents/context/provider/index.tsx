import { useEnsureSidePanelOpenOnDesktop, useWindowSize } from "@/hooks";
import { DocumentsPanelContext } from "../context";
import type { DocumentsPanelContextValue } from "../types";
import { useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  initialValue?: boolean;
}

export const DocumentsPanelProvider: React.FC<Props> = ({
  children,
  initialValue = true,
}) => {
  const [panelOpen, setPanelOpen] = useState<boolean>(initialValue);
  const { width } = useWindowSize();

  useEnsureSidePanelOpenOnDesktop(width, panelOpen, setPanelOpen);

  const togglePanel = () => {
    setPanelOpen((prev) => !prev);
  };

  const value: DocumentsPanelContextValue = {
    panelOpen,
    setPanelOpen,
    togglePanel,
  };

  return (
    <DocumentsPanelContext.Provider value={value}>
      {children}
    </DocumentsPanelContext.Provider>
  );
};
