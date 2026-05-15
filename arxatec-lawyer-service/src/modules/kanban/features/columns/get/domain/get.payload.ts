import { z } from 'zod';
import type { TaskAssignedUser } from '../../../../../../types';
import { GetSchema } from './get.schema';

export type GetRequest = z.infer<typeof GetSchema>;
export interface TaskSummary {
  id: string;
  title: string;
  description: string | null;
  position: number;
  priority: 'high' | 'medium' | 'low' | 'critical';
  due_date: string | null;
  start_date: string | null;
  case_id?: string | null;
  assigned_to?: TaskAssignedUser | null;
}

export interface Column {
  id: string;
  title: string;
  position: number;
  tasks?: TaskSummary[];
}
