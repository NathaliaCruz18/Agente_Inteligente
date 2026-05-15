import { useContext } from "react";
import { ViewTableContext } from "../context";

export const useViewTableContext = () => {
  const context = useContext(ViewTableContext);
  if (!context) {
    throw new Error(
      "useViewTableContext should be used within ViewTableProvider"
    );
  }
  return context;
};
