import { createContext } from "react";
import type { DocumentsPanelContextValue } from "../types";

export const DocumentsPanelContext = createContext<
  DocumentsPanelContextValue | undefined
>(undefined);
