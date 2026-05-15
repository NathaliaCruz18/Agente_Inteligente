import { z } from 'zod';
import { GetListSchema } from './get_list.schema';
import { WorkspaceRole } from '../../../../../../types';

export type GetListRequest = z.infer<typeof GetListSchema>;

export type WorkspaceListItem = {
  id: string;
  name: string;
  avatar: string | null;
  created_at: Date;
  updated_at: Date;
  role: WorkspaceRole;
  members: number;
};

export type GetListResponse = WorkspaceListItem[];
