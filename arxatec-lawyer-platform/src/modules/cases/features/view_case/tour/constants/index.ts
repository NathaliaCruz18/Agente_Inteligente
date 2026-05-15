/**
 * IDs de elementos anclados al tour de la vista de caso (única fuente de verdad).
 * Usar en JSX como `id={...}` y en consultas vía `caseViewTourElementSelector` / `queryCaseViewTourElement`.
 */
export const CASE_VIEW_TOUR_ELEMENT_IDS = {
  GENERAL_INFORMATION: "case-general-information",
  TAB_SUMMARY: "case-tab-summary",
  TAB_DOCUMENTS: "case-tab-documents",
  TAB_EXTERNAL_CLIENT: "case-tab-external_client",
  TAB_EVENTS: "case-tab-events",
  TAB_NOTES: "case-tab-notes",
  TAB_FINANCE: "case-tab-finance",
  TAB_ENTITIES: "case-tab-entities",
  TAB_TIMELINE: "case-tab-timeline",
} as const;

export type CaseViewTourElementId =
  (typeof CASE_VIEW_TOUR_ELEMENT_IDS)[keyof typeof CASE_VIEW_TOUR_ELEMENT_IDS];
