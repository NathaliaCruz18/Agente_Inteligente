import type { SearchLegalDocumentsStreamPayload } from "@/utilities/see";
import type { SourceCategory } from "./types";

export function mapSearchLegalDocumentsPayloadToCategories(
  payload: SearchLegalDocumentsStreamPayload,
): SourceCategory[] {
  const refs = payload.references ?? [];
  if (refs.length === 0) {
    return [];
  }

  const count = payload.reference_count ?? refs.length;

  return [
    {
      id: "stream-legal-documents",
      title: "Buscó en documentos legales",
      variant: "legislacion",
      count,
      items: refs.map((r, i) => ({
        id: (r.file_key && String(r.file_key)) || `legal-ref-${i}`,
        kindLabel: "Documento",
        title: (r.title_reference && r.title_reference.trim()) || "Sin título",
      })),
    },
  ];
}
