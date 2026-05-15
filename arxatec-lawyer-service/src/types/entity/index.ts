export type CaseEntityReference = {
  file_id: string;
  file_name?: string | null;
  page?: number | null;
};

export type CaseEntity = {
  id: string;
  case_id: string;
  workspace_id: string;

  name: string;
  description: string;
  alias: string[];
  rol: string;

  reference_file_ids: string[];
  reference_pages: number[];

  created_at: Date;
  updated_at: Date;
};

export const ENTITY_ROLES = [
  'DEMANDANTE',
  'DEMANDADO',
  'JUEZ',
  'FISCAL',
  'TESTIGO',
  'ABOGADO',
  'PERITO',
  'NOTARIO',
  'OTRO',
] as const;

export type EntityRole = (typeof ENTITY_ROLES)[number];

export const isEntityRole = (value: string): value is EntityRole => {
  return (ENTITY_ROLES as readonly string[]).includes(value);
};

export type CreateCaseEntityInput = {
  case_id: string;
  name: string;
  description: string;
  alias: string[];
  rol: string;

  references?: CaseEntityReference[];
};

export type CaseEntityWithReferences = Omit<
  CaseEntity,
  'reference_file_ids' | 'reference_pages'
> & {
  references: CaseEntityReference[];
};

export type CaseEntityDetectSyncIncomingEntity = {
  name: string;
  description: string;
  alias: string[];
  rol: EntityRole;
  references: CaseEntityReference[];
};
