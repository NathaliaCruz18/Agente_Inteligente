import { z } from 'zod';
import { Case, PaginationMeta } from '../../../../../../types';
import { GetListSchema } from './get_list.schema';

export type GetListRequest = z.infer<typeof GetListSchema>;

export interface GetListResponse {
  cases: Case[];
  pagination: PaginationMeta;
}
