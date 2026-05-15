import type { Driver } from "driver.js";
import type { CaseViewTourElementId } from "../constants";

/** Metadatos de un paso del tour asociado a una pestaña del caso */
export type CaseViewTourTabStepDefinition = {
  elementId: CaseViewTourElementId;
  tabValue: string;
  title: string;
  description: string;
};

/** Callbacks para enlazar el paso de Driver.js con el estado del tour (pestaña pendiente). */
export type CaseViewTourTabStepHandlers = {
  onHighlight: (driver: Driver) => void;
  onDeselect: () => void;
};
