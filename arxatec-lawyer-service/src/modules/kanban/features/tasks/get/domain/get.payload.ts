import type { TaskAttachment, TaskDetail } from '../../../../../../types';

export interface TaskSubtaskDetail extends Omit<
  TaskDetail,
  'due_date' | 'created_at' | 'updated_at'
> {
  due_date: string | null;
  created_at: string;
  updated_at: string;
  start_date: string | null;
  parent_id: string | null;
  children_count: number;
}

export interface GetByIdResponse extends Omit<
  TaskDetail,
  'due_date' | 'created_at' | 'updated_at' | 'parent_id' | 'children_count'
> {
  column: {
    id: string;
    position: number;
  };
  subtasks: TaskSubtaskDetail[];
  attachments: TaskAttachment[];
  start_date: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  parent_id: string | null;
  parent?: { title: string } | null;
  children_count: number;
  folder_id?: string;
  attachments_folder_id?: string;
}
