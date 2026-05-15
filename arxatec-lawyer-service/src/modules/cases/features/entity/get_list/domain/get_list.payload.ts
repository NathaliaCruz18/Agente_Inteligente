import { z } from 'zod';
import { GetListSchema } from './get_list.schema';
import { CaseEntityWithReferences, PaginationMeta } from '../../../../../../types';

export type GetListPayload = z.infer<typeof GetListSchema>;

export type CaseEntityGetListResponse = {
  entities: CaseEntityWithReferences[];
  pagination: PaginationMeta;
};
