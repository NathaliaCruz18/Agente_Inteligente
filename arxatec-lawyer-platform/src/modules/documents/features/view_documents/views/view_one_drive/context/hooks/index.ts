import { useContext } from "react";
import { ViewFilesContext } from "../context";
import type { ViewFilesContextValue } from "../types";

export const useViewFilesContext = (): ViewFilesContextValue => {
  const context = useContext(ViewFilesContext);
  if (!context) {
    throw new Error(
      "useViewFilesContext must be used within a ViewFilesProvider",
    );
  }
  return context;
};
