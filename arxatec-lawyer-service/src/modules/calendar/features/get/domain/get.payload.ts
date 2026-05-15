import { z } from 'zod';
import { GetSchema } from './get.schema';
import { Event } from '../../../../../types';

export type GetRequest = z.infer<typeof GetSchema>;

export interface GetResponse extends Event {
  case_id?: string;
}