import { useContext } from "react";
import { SelectDocumentsContext } from "../context";

export const useSelectDocumentsContext = () => {
  const context = useContext(SelectDocumentsContext);
  if (!context) {
    throw new Error(
      "useSelectDocumentsContext debe usarse dentro de SelectDocumentsProvider",
    );
  }
  return context;
};
