import { createContext } from "react";
import type { ViewTrashContextValue } from "../types";

export const ViewTrashContext = createContext<
  ViewTrashContextValue | undefined
>(undefined);
