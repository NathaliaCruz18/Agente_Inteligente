export const CASE_CATEGORY = {
  CIVIL: 'civil',
  LABOR: 'labor',
  FAMILY: 'family',
  CRIMINAL: 'criminal',
  CONSTITUTIONAL: 'constitutional',
  ADMINISTRATIVE: 'administrative',
  TAX: 'tax',
  COMMERCIAL: 'commercial',
  PROCEDURAL: 'procedural',
  INTERNATIONAL_PUBLIC: 'international_public',
  INTERNATIONAL_PRIVATE: 'international_private',
  ENVIRONMENTAL: 'environmental',
  MINING_ENERGY: 'mining_energy',
  URBAN_REAL_ESTATE: 'urban_real_estate',
  NOTARIAL_REGISTRAL: 'notarial_registral',
  MARITIME_AERONAUTICAL: 'maritime_aeronautical',
  INTELLECTUAL_PROPERTY: 'intellectual_property',
  DIGITAL: 'digital',
} as const;

export const CASE_URGENCY = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
  CRITICAL: 'critical',
} as const;

export const CASE_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  CLOSED: 'closed',
  ARCHIVED: 'archived',
  UNDER_NEGOTIATION: 'under_negotiation',
  WAITING_FOR_CUSTOMER: 'waiting_for_customer',
  AWAITING_TRIAL: 'awaiting_trial',
  WAITING: 'waiting',
} as const;

export const CASE_URGENCY_LABEL: Record<CaseUrgency, string> = {
  [CASE_URGENCY.HIGH]: 'Alta',
  [CASE_URGENCY.MEDIUM]: 'Media',
  [CASE_URGENCY.LOW]: 'Baja',
  [CASE_URGENCY.CRITICAL]: 'Critica',
};

export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  [CASE_STATUS.OPEN]: 'Abierto',
  [CASE_STATUS.IN_PROGRESS]: 'En progreso',
  [CASE_STATUS.CLOSED]: 'Cerrado',
  [CASE_STATUS.ARCHIVED]: 'Archivado',
  [CASE_STATUS.UNDER_NEGOTIATION]: 'En negociacion',
  [CASE_STATUS.WAITING_FOR_CUSTOMER]: 'En espera del cliente',
  [CASE_STATUS.AWAITING_TRIAL]: 'En espera judicial',
  [CASE_STATUS.WAITING]: 'En espera',
};

export const CASE_CATEGORY_LABEL: Record<CaseCategory, string> = {
  [CASE_CATEGORY.CIVIL]: 'Derecho civil',
  [CASE_CATEGORY.FAMILY]: 'Derecho familiar',
  [CASE_CATEGORY.LABOR]: 'Derecho laboral',
  [CASE_CATEGORY.CRIMINAL]: 'Derecho penal',
  [CASE_CATEGORY.CONSTITUTIONAL]: 'Derecho constitucional',
  [CASE_CATEGORY.ADMINISTRATIVE]: 'Derecho administrativo',
  [CASE_CATEGORY.TAX]: 'Derecho tributario',
  [CASE_CATEGORY.COMMERCIAL]: 'Derecho comercial o empresarial',
  [CASE_CATEGORY.PROCEDURAL]: 'Derecho procesal',
  [CASE_CATEGORY.INTERNATIONAL_PUBLIC]: 'Derecho internacional publico',
  [CASE_CATEGORY.INTERNATIONAL_PRIVATE]: 'Derecho internacional privado',
  [CASE_CATEGORY.ENVIRONMENTAL]: 'Derecho ambiental',
  [CASE_CATEGORY.MINING_ENERGY]: 'Derecho minero y energetico',
  [CASE_CATEGORY.URBAN_REAL_ESTATE]: 'Derecho urbanistico e inmobiliario',
  [CASE_CATEGORY.NOTARIAL_REGISTRAL]: 'Derecho notarial y registral',
  [CASE_CATEGORY.MARITIME_AERONAUTICAL]: 'Derecho maritimo y aeronautico',
  [CASE_CATEGORY.INTELLECTUAL_PROPERTY]: 'Derecho de la propiedad intelectual',
  [CASE_CATEGORY.DIGITAL]: 'Derecho digital o informatico',
};
export interface CreateCase {
  title: string;
  description: string;
  category: CaseCategory;
  urgency: CaseUrgency;
  status: CaseStatus;
  reference_code: string;
  contact_id?: string;
  user_id: string;
  workspace_id: string;
}
export type CaseCategory = (typeof CASE_CATEGORY)[keyof typeof CASE_CATEGORY];
export type CaseUrgency = (typeof CASE_URGENCY)[keyof typeof CASE_URGENCY];
export type CaseStatus = (typeof CASE_STATUS)[keyof typeof CASE_STATUS];

export interface CaseCreator {
  full_name: string | null;
  avatar: string | null;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  category: CaseCategory;
  status: CaseStatus;
  urgency: CaseUrgency;
  archived?: boolean;
  reference_code?: string;
  created_at: Date;
  contact_id?: string | null;
  lawyer_id?: string | null;
  folder_id?: string | null;
  creator: CaseCreator | null;
}
