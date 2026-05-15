import type { DriveStep } from "driver.js";
import type { CaseViewTourElementId } from "../constants";
import type {
  CaseViewTourTabStepDefinition,
  CaseViewTourTabStepHandlers,
} from "../types";

/** Selector CSS `#id` para Driver.js o `querySelector`. */
export function caseViewTourElementSelector(
  elementId: CaseViewTourElementId | string
): string {
  return `#${elementId}`;
}

export function queryCaseViewTourElement(
  elementId: CaseViewTourElementId | string
): Element | null {
  if (typeof document === "undefined") return null;
  return document.querySelector(caseViewTourElementSelector(elementId));
}

export function scrollCaseViewTourTargetIntoView(
  element: Element | undefined
): void {
  element?.scrollIntoView({
    behavior: "smooth",
    inline: "center",
    block: "nearest",
  });
}

export function withCaseViewTourTabContinueHint(description: string): string {
  return `${description} Puedes seguir con «Siguiente» o abrir la sección desde el panel.`;
}

export function createCaseViewTourTabDriveStep(
  def: CaseViewTourTabStepDefinition,
  handlers: CaseViewTourTabStepHandlers
): DriveStep {
  return {
    element: caseViewTourElementSelector(def.elementId),
    popover: {
      title: def.title,
      description: withCaseViewTourTabContinueHint(def.description),
      side: "bottom",
      align: "center",
    },
    onHighlighted: (el, _step, { driver }) => {
      handlers.onHighlight(driver);
      scrollCaseViewTourTargetIntoView(el);
    },
    onDeselected: handlers.onDeselect,
  };
}
