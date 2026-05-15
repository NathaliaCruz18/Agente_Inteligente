import type { ContactCustomFieldItem } from "@/types";

export const FIELD_TYPE_OPTIONS: {
  value: ContactCustomFieldItem["type"];
  label: string;
}[] = [
  { value: "text", label: "Texto" },
  { value: "number", label: "Número" },
  { value: "date", label: "Fecha" },
  { value: "checkbox", label: "Casilla" },
];

export function customFieldTypeLabel(
  t: ContactCustomFieldItem["type"]
): string {
  return FIELD_TYPE_OPTIONS.find((o) => o.value === t)?.label ?? t;
}
