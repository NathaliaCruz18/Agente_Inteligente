import { z } from 'zod';
import { PaginationMeta } from '../../../../../../types';
import { GetListSchema } from './get_list.schema';

export type GetListRequest = z.infer<typeof GetListSchema>;

export interface Space {
  id: string;
  name: string;
  icon: string;
  created_at: Date;
  updated_at: Date;
}

export interface GetListResponse {
  spaces: Space[];
  pagination: PaginationMeta;
}
