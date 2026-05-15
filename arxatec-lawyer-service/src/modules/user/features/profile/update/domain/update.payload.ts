import { z } from 'zod';
import { UpdateSchema } from './update.schema';
import { UserGender } from '../../../../../../types';

export type UpdateRequest = z.infer<typeof UpdateSchema>;

export interface UpdateResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  user_details: { gender: UserGender; birth_date: Date | null };
}
