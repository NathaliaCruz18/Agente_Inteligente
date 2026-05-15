import { useContext } from "react";
import { ViewTrashContext } from "../context";

export const useViewTrashContext = () => {
  const context = useContext(ViewTrashContext);
  if (!context) {
    throw new Error(
      "useViewTrashContext should be used within ViewTrashProvider"
    );
  }
  return context;
};
