import { z } from 'zod';
import { Contact, PaginationMeta } from '../../../../../../types';
import { GetListSchema } from './get_list.schema';

export type GetListRequest = z.infer<typeof GetListSchema>;

export interface GetListResponse {
  contacts: Contact[];
  pagination: PaginationMeta;
}
