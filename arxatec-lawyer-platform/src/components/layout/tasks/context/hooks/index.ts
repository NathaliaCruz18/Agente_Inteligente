import { useContext } from "react";
import { TaskLayoutContext } from "../context";
import type { TaskLayoutContextType } from "../types";

export const useTaskLayoutContext = (): TaskLayoutContextType => {
  const context = useContext(TaskLayoutContext);
  if (!context) {
    throw new Error(
      "useTaskLayoutContext must be used within a TaskLayoutProvider"
    );
  }
  return context;
};
