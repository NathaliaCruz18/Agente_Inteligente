import { createContext } from "react";
import type { CaseDocumentsContextValue } from "../types";

export const CaseDocumentsContext = createContext<
  CaseDocumentsContextValue | undefined
>(undefined);
