import { z } from 'zod';
import { GetListSchema } from './get_list.schema';
import { EventResume } from '../../../../../types';

export type GetListRequest = z.infer<typeof GetListSchema>;

export type GetListResponse = EventResume[];
