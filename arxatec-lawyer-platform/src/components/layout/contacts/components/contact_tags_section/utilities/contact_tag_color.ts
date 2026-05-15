/** Misma paleta por defecto que `ColorPicker` de arxatec-ui. */
export const CONTACT_TAG_COLOR_SWATCHES = [
  "#171717",
  "#2563EB",
  "#0F766E",
  "#7C3AED",
  "#DB2777",
  "#EA580C",
  "#CA8A04",
  "#DC2626",
  "#059669",
  "#0EA5E9",
  "#4F46E5",
  "#64748B",
  "#C026D3",
  "#14B8A6",
  "#06B6D4",
  "#84CC16",
  "#22C55E",
  "#8B5CF6",
  "#A855F7",
  "#F97316",
  "#F43F5E",
  "#78716C",
  "#0891B2",
  "#FBBF24",
] as const;

/** Mismo color de respaldo que usa `ColorPickerPanel` cuando el valor no es hex válido. */
export const CONTACT_TAG_COLOR_PICKER_FALLBACK = "#171717";

export function normalizeContactTagHex(value: string): string | null {
  const t = value.trim().replace(/^#/, "");
  if (!/^[\da-fA-F]{3}([\da-fA-F]{3})?$/.test(t)) return null;
  const full =
    t.length === 3
      ? t
          .split("")
          .map((c) => `${c}${c}`)
          .join("")
      : t;
  return `#${full.toUpperCase()}`;
}
