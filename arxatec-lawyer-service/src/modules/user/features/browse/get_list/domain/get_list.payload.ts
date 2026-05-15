import { z } from 'zod';
import { GetListSchema } from './get_list.schema';
import { PaginationMeta } from '../../../../../../types';

export type GetListRequest = z.infer<typeof GetListSchema>;

export type LawyerLocation = {
  latitude: number;
  longitude: number;
  address: string;
};

export type LawyerListItem = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  profile_image: string | null;
  speciality: string | null;
  experience: number | null;
  biography: string | null;
  linkedin: string | null;
  locations: LawyerLocation[];
};

export type GetListResponse = {
  lawyers: LawyerListItem[];
  pagination: PaginationMeta;
};
