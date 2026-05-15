import type { GetSpacesResponse } from "../../types";

export interface TaskLayoutContextType {
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  togglePanel: () => void;
  userInteractedRef: React.MutableRefObject<boolean>;
  spacesData: GetSpacesResponse | undefined;
  spacesIsPending: boolean;
  spacesIsError: boolean;
}

export interface TaskLayoutProviderProps {
  children: React.ReactNode;
  initialValue?: boolean;
}
