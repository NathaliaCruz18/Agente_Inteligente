import { z } from 'zod';
import { GetSchema } from './get.schema';

export type GetRequest = z.infer<typeof GetSchema>;

export interface Space {
  id: string;
  name: string;
  icon: string;
  created_at: Date;
  updated_at: Date;
}

export type GetResponse = Space;
