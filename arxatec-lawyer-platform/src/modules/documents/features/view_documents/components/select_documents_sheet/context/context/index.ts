import { createContext } from "react";
import type { SelectDocumentsContextValue } from "../types";

export const SelectDocumentsContext = createContext<
  SelectDocumentsContextValue | undefined
>(undefined);
