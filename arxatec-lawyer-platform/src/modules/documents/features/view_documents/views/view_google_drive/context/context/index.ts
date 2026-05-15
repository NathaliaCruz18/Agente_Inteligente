import { createContext } from "react";
import type { ViewFilesContextValue } from "../types";

export const ViewFilesContext = createContext<
  ViewFilesContextValue | undefined
>(undefined);
