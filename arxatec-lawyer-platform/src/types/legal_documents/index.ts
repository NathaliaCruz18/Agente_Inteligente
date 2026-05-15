import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building2,
  Coins,
  FileText,
  Gavel,
  Landmark,
  Scale,
} from "lucide-react";

export const LEGAL_AREA = {
  CIVIL: "Derecho civil",
  PENAL: "Derecho penal",
  CONSTITUCIONAL: "Derecho constitucional",
  LABORAL: "Derecho laboral",
  TRIBUTARIO: "Derecho tributario",
  CORPORATIVO: "Derecho corporativo",
  ADMINISTRATIVO: "Derecho administrativo",
} as const;

export type LegalArea = (typeof LEGAL_AREA)[keyof typeof LEGAL_AREA];

export const LegalAreaIcon = {
  [LEGAL_AREA.CIVIL]: Scale,
  [LEGAL_AREA.PENAL]: Gavel,
  [LEGAL_AREA.CONSTITUCIONAL]: Landmark,
  [LEGAL_AREA.LABORAL]: Briefcase,
  [LEGAL_AREA.TRIBUTARIO]: Coins,
  [LEGAL_AREA.CORPORATIVO]: Building2,
  [LEGAL_AREA.ADMINISTRATIVO]: FileText,
} as const satisfies Record<LegalArea, LucideIcon>;

/** Normalized keys (lowercase) for short/API labels that are not the full filter label. */
const LEGAL_AREA_ALIAS_BY_NORMALIZED: Record<string, LegalArea> = {
  civil: LEGAL_AREA.CIVIL,
  penal: LEGAL_AREA.PENAL,
  constitucional: LEGAL_AREA.CONSTITUCIONAL,
  laboral: LEGAL_AREA.LABORAL,
  tributario: LEGAL_AREA.TRIBUTARIO,
  corporativo: LEGAL_AREA.CORPORATIVO,
  administrativo: LEGAL_AREA.ADMINISTRATIVO,
};

/**
 * Resolves assorted `legal_area` strings from the API/ingest (e.g. "Constitucional", "civil")
 * to the canonical {@link LegalArea} used by {@link LegalAreaIcon} and filters.
 */
export function resolveCanonicalLegalArea(
  raw: string | null | undefined,
): LegalArea | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;

  if (Object.hasOwn(LegalAreaIcon, trimmed)) {
    return trimmed as LegalArea;
  }

  const lower = trimmed.toLowerCase();
  for (const canonical of Object.values(LEGAL_AREA)) {
    if (canonical.toLowerCase() === lower) {
      return canonical;
    }
  }

  return LEGAL_AREA_ALIAS_BY_NORMALIZED[lower];
}

export const SUBAREAS_BY_AREA: Record<string, string[]> = {
  [LEGAL_AREA.CIVIL]: [
    "Obligaciones y contratos",
    "Derechos reales",
    "Derecho familiar",
    "Derecho sucesorio",
  ],
  [LEGAL_AREA.PENAL]: [
    "Parte general",
    "Delitos contra la administración pública",
    "Delitos patrimoniales",
  ],
  [LEGAL_AREA.CONSTITUCIONAL]: [
    "Derechos fundamentales",
    "Control constitucional",
    "Garantías constitucionales",
    "Organización del estado",
    "Régimen económico",
    "Régimen electoral",
    "Administración de justicia",
    "Acceso a la información",
    "Privacidad y datos personales",
  ],
  [LEGAL_AREA.LABORAL]: [
    "Relaciones laborales",
    "Seguridad y salud en el trabajo",
    "Beneficios sociales",
  ],
  [LEGAL_AREA.TRIBUTARIO]: [
    "Procedimiento tributario",
    "Fiscalización",
    "Obligaciones tributarias",
  ],
  [LEGAL_AREA.CORPORATIVO]: [
    "Sociedades mercantiles",
    "Gobierno corporativo",
    "Contratos empresariales",
  ],
  [LEGAL_AREA.ADMINISTRATIVO]: [
    "Procedimiento administrativo",
    "Contratación pública",
    "Gestión pública",
  ],
};

export const LEGAL_SOURCE = {
  CONGRESO: "Congreso de la república",
  TC: "Tribunal constitucional",
  EL_PERUANO: "Diario oficial el peruano",
  PODER_JUDICIAL: "Poder judicial",
  MINJUS: "Ministerio de justicia y derechos humanos",
  DEFENSORIA: "Defensoría del pueblo",
  JNE: "Jurado nacional de elecciones",
} as const;

export type LegalSource = (typeof LEGAL_SOURCE)[keyof typeof LEGAL_SOURCE];

export const LEGAL_STATUS = {
  VIGENTE: "Vigente",
  DEROGADO: "Derogado",
  EN_REVISION: "En revisión",
} as const;

export type LegalStatus = (typeof LEGAL_STATUS)[keyof typeof LEGAL_STATUS];
