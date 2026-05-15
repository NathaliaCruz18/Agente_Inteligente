import { CaseEntity, EntityRole } from '../../../../../../types';

export type CaseEntityDetectSyncRepositoryEntityInput = {
  name: string;
  description: string;
  alias: string[];
  rol: EntityRole;
  reference_file_ids: string[];
  reference_pages: number[];
};

export type CaseEntityDetectSyncResult = {
  count: number;
  entities: CaseEntity[];
};
