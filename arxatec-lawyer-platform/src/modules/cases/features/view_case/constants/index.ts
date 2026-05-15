/** Slugs en la URL para secciones de la vista de caso (/:workspace_id/casos/:id/:slug). */
export const CASE_VIEW_SECTION_SLUGS = [
  "informacion",
  "resumen",
  "documentos",
  "cliente",
  "eventos",
  "notas",
  "finanzas",
  "entidades",
  "cronologia",
] as const;

export type CaseViewSectionSlug = (typeof CASE_VIEW_SECTION_SLUGS)[number];

/** Valores internos alineados con la lógica previa de pestañas / tour. */
export type CaseViewTabValue =
  | "information"
  | "summary"
  | "documents"
  | "external_client"
  | "events"
  | "notes"
  | "finance"
  | "entities"
  | "timeline";

export const CASE_VIEW_SLUG_TO_TAB: Record<CaseViewSectionSlug, CaseViewTabValue> =
  {
    informacion: "information",
    resumen: "summary",
    documentos: "documents",
    cliente: "external_client",
    eventos: "events",
    notas: "notes",
    finanzas: "finance",
    entidades: "entities",
    cronologia: "timeline",
  };

export const CASE_VIEW_TAB_TO_SLUG: Record<CaseViewTabValue, CaseViewSectionSlug> =
  {
    information: "informacion",
    summary: "resumen",
    documents: "documentos",
    external_client: "cliente",
    events: "eventos",
    notes: "notas",
    finance: "finanzas",
    entities: "entidades",
    timeline: "cronologia",
  };

export function isValidCaseViewSectionSlug(
  value: string | undefined
): value is CaseViewSectionSlug {
  return (
    !!value &&
    (CASE_VIEW_SECTION_SLUGS as readonly string[]).includes(value)
  );
}

export function caseViewSlugToTab(slug: CaseViewSectionSlug): CaseViewTabValue {
  return CASE_VIEW_SLUG_TO_TAB[slug];
}
