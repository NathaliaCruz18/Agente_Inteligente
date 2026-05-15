import { useContext } from "react";
import { DocumentsPanelContext } from "../context";

export const useDocumentsPanelContext = () => {
  const context = useContext(DocumentsPanelContext);
  if (!context) {
    throw new Error(
      "useDocumentsPanelContext debe usarse dentro de DocumentsPanelProvider"
    );
  }
  return context;
};
