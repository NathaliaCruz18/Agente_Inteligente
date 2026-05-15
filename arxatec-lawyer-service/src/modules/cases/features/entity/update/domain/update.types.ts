import { EntityRole } from '../../../../../../types';

export type UpdateCaseEntityRepositoryInput = {
  name?: string;
  description?: string;
  alias?: string[];
  rol?: EntityRole;

  reference_file_ids?: string[];
  reference_pages?: number[];
};
