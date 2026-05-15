import type { z } from 'zod';
import type { PaginationMeta, TaskDetail } from '../../../../../../types';
import { GetListSchema } from './get_list.schema';

export type GetListPayload = z.infer<typeof GetListSchema>;

export type TaskListItem = Omit<TaskDetail, 'created_at' | 'updated_at' | 'due_date'> & {
  created_at: string;
  updated_at: string;
  due_date: string | null;
};

export type TaskListResponseItem = {
  tasks: TaskListItem[];
  pagination: PaginationMeta;
};
