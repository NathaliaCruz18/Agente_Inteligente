import {
  Scale,
  Users,
  Briefcase,
  Gavel,
  Landmark,
  FileText,
  Coins,
  Building2,
  ScrollText,
  Globe,
  ShieldCheck,
  Leaf,
  Factory,
  Home,
  PenTool,
  Ship,
  Lightbulb,
  Cpu,
} from "lucide-react";

// Case status
export const CaseStatus = {
  OPEN: "open",
  IN_PENDING: "in_progress",
  CLOSE: "closed",
  ARCHIVED: "archived",
  UNDER_NEGOTIATION: "under_negotiation",
  WAITING_FOR_CUSTOMER: "waiting_for_customer",
  AWAITING_TRIAL: "awaiting_trial",
  WAITING: "waiting",
};

export const CaseStatusLabel = {
  [CaseStatus.OPEN]: "Abierto",
  [CaseStatus.IN_PENDING]: "En progreso",
  [CaseStatus.CLOSE]: "Cerrado",
  [CaseStatus.ARCHIVED]: "Archivado",
  [CaseStatus.WAITING]: "En espera",
  [CaseStatus.UNDER_NEGOTIATION]: "En negociación",
  [CaseStatus.WAITING_FOR_CUSTOMER]: "En espera del cliente",
  [CaseStatus.AWAITING_TRIAL]: "En espera judicial",
};

export const CaseStatusColors = {
  [CaseStatus.OPEN]: {
    background: "bg-case-status-open-background",
    foreground: "text-case-status-open-foreground",
  },
  [CaseStatus.IN_PENDING]: {
    background: "bg-case-status-in-progress-background",
    foreground: "text-case-status-in-progress-foreground",
  },
  [CaseStatus.CLOSE]: {
    background: "bg-case-status-closed-background",
    foreground: "text-case-status-closed-foreground",
  },
  [CaseStatus.ARCHIVED]: {
    background: "bg-case-status-archived-background",
    foreground: "text-case-status-archived-foreground",
  },
  [CaseStatus.UNDER_NEGOTIATION]: {
    background: "bg-case-status-under-negotiation-background",
    foreground: "text-case-status-under-negotiation-foreground",
  },
  [CaseStatus.WAITING_FOR_CUSTOMER]: {
    background: "bg-case-status-waiting-for-customer-background",
    foreground: "text-case-status-waiting-for-customer-foreground",
  },
  [CaseStatus.AWAITING_TRIAL]: {
    background: "bg-case-status-awaiting-trial-background",
    foreground: "text-case-status-awaiting-trial-foreground",
  },
  [CaseStatus.WAITING]: {
    background: "bg-case-status-waiting-background",
    foreground: "text-case-status-waiting-foreground",
  },
};

// Case Category
export const CaseCategory = {
  CIVIL: "civil",
  FAMILY: "family",
  LABOR: "labor",
  PENAL: "criminal",
  CONSTITUTIONAL: "constitutional",
  ADMINISTRATIVE: "administrative",
  TAX: "tax",
  COMMERCIAL: "commercial",
  PROCEDURAL: "procedural",
  INTERNATIONAL_PUBLIC: "international_public",
  INTERNATIONAL_PRIVATE: "international_private",
  ENVIRONMENTAL: "environmental",
  MINING_ENERGY: "mining_energy",
  URBAN_REAL_ESTATE: "urban_real_estate",
  NOTARIAL_REGISTRAL: "notarial_registral",
  MARITIME_AERONAUTICAL: "maritime_aeronautical",
  INTELLECTUAL_PROPERTY: "intellectual_property",
  DIGITAL: "digital",
};

export const CaseCategoryLabel = {
  [CaseCategory.CIVIL]: "Derecho civil",
  [CaseCategory.FAMILY]: "Derecho familiar",
  [CaseCategory.LABOR]: "Derecho laboral",
  [CaseCategory.PENAL]: "Derecho penal",
  [CaseCategory.CONSTITUTIONAL]: "Derecho constitucional",
  [CaseCategory.ADMINISTRATIVE]: "Derecho administrativo",
  [CaseCategory.TAX]: "Derecho tributario",
  [CaseCategory.COMMERCIAL]: "Derecho comercial o empresarial",
  [CaseCategory.PROCEDURAL]: "Derecho procesal",
  [CaseCategory.INTERNATIONAL_PUBLIC]: "Derecho internacional público",
  [CaseCategory.INTERNATIONAL_PRIVATE]: "Derecho internacional privado",
  [CaseCategory.ENVIRONMENTAL]: "Derecho ambiental",
  [CaseCategory.MINING_ENERGY]: "Derecho minero y energético",
  [CaseCategory.URBAN_REAL_ESTATE]: "Derecho urbanístico e inmobiliario",
  [CaseCategory.NOTARIAL_REGISTRAL]: "Derecho notarial y registral",
  [CaseCategory.MARITIME_AERONAUTICAL]: "Derecho marítimo y aeronáutico",
  [CaseCategory.INTELLECTUAL_PROPERTY]: "Derecho de la propiedad intelectual",
  [CaseCategory.DIGITAL]: "Derecho digital o informático",
};

export const CaseCategoryIcon = {
  [CaseCategory.CIVIL]: Scale,
  [CaseCategory.FAMILY]: Users,
  [CaseCategory.LABOR]: Briefcase,
  [CaseCategory.PENAL]: Gavel,
  [CaseCategory.CONSTITUTIONAL]: Landmark,
  [CaseCategory.ADMINISTRATIVE]: FileText,
  [CaseCategory.TAX]: Coins,
  [CaseCategory.COMMERCIAL]: Building2,
  [CaseCategory.PROCEDURAL]: ScrollText,
  [CaseCategory.INTERNATIONAL_PUBLIC]: Globe,
  [CaseCategory.INTERNATIONAL_PRIVATE]: ShieldCheck,
  [CaseCategory.ENVIRONMENTAL]: Leaf,
  [CaseCategory.MINING_ENERGY]: Factory,
  [CaseCategory.URBAN_REAL_ESTATE]: Home,
  [CaseCategory.NOTARIAL_REGISTRAL]: PenTool,
  [CaseCategory.MARITIME_AERONAUTICAL]: Ship,
  [CaseCategory.INTELLECTUAL_PROPERTY]: Lightbulb,
  [CaseCategory.DIGITAL]: Cpu,
} as const;

// Case urgency
export const CaseUrgency = {
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
  CRITICAL: "critical",
};

export const CaseUrgencyLabel = {
  [CaseUrgency.HIGH]: "Alta",
  [CaseUrgency.MEDIUM]: "Media",
  [CaseUrgency.LOW]: "Baja",
  [CaseUrgency.CRITICAL]: "Crítico",
};

export const CaseUrgencyColors = {
  [CaseUrgency.HIGH]: {
    background: "bg-case-urgency-high-background",
    foreground: "text-case-urgency-high-foreground",
  },
  [CaseUrgency.MEDIUM]: {
    background: "bg-case-urgency-medium-background",
    foreground: "text-case-urgency-medium-foreground",
  },
  [CaseUrgency.LOW]: {
    background: "bg-case-urgency-low-background",
    foreground: "text-case-urgency-low-foreground",
  },
  [CaseUrgency.CRITICAL]: {
    background: "bg-case-urgency-critical-background",
    foreground: "text-case-urgency-critical-foreground",
  },
};

// Case attachment category
export const CaseAttachmentCategory = {
  CONTRACT: "contract",
  EVIDENCE: "evidence",
  NOTES: "notes",
  OTHER: "others",
};

export const CaseAttachmentCategoryLabel = {
  [CaseAttachmentCategory.CONTRACT]: "Contrato",
  [CaseAttachmentCategory.EVIDENCE]: "Evidencia",
  [CaseAttachmentCategory.NOTES]: "Notas",
  [CaseAttachmentCategory.OTHER]: "Otros",
};

// Interfaces
export interface CaseCreator {
  full_name: string | null;
  avatar: string | null;
}

export interface Case {
  id: string;
  reference_code: string;
  title: string;
  description: string;
  status: keyof typeof CaseStatus;
  category: keyof typeof CaseCategory;
  urgency: keyof typeof CaseUrgency;
  /** Presente en listados/detalle cuando la API lo envía. */
  archived?: boolean;
  is_public: boolean;
  created_at: Date;
  contact_id?: string | null;
  lawyer_id?: string | null;
  folder_id?: string | null;
  creator: CaseCreator | null;
}

export interface CaseAttachment {
  id: string;
  label: string;
  description: string | null;
  category: keyof typeof CaseAttachmentCategory;
  uploaded_by: string;
  created_at: Date;
  url: string;
}
