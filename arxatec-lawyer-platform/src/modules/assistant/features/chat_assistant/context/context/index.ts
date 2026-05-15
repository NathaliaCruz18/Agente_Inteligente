import { createContext } from "react";
import type { ChatAssistantContextValue } from "../types";

export const ChatAssistantContext = createContext<
  ChatAssistantContextValue | undefined
>(undefined);
