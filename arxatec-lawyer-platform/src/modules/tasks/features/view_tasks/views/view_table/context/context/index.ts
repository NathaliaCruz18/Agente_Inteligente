import { createContext } from "react";
import type { ViewTableContextValue } from "../types";

export const ViewTableContext = createContext<
  ViewTableContextValue | undefined
>(undefined);
