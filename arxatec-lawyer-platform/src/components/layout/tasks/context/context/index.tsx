import { createContext } from "react";
import type { TaskLayoutContextType } from "../types";

export const TaskLayoutContext = createContext<
  TaskLayoutContextType | undefined
>(undefined);
