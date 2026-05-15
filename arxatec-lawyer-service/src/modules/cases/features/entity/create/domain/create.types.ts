import { EntityRole } from '../../../../../../types';

export type CreateRepositoryInput = {
  case_id: string;
  name: string;
  description: string;
  alias: string[];
  rol: EntityRole;
  reference_file_ids: string[];
  reference_pages: number[];
};