import { createContext } from "react";
import type { SendMessageAssistantContextType } from "../types";

export const SendMessageAssistantContext =
  createContext<SendMessageAssistantContextType | null>(null);
