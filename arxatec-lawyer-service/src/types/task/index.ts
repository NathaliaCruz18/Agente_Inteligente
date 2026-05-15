export interface TaskBasic {
  id: string;
  title: string;
  position: number;
}

export interface TaskDetail extends TaskBasic {
  description?: string | null;
  due_date?: Date | null;
  priority?: 'high' | 'medium' | 'low' | 'critical';
  created_at: Date;
  updated_at: Date;
  case_id?: string | null;
  tags: TaskTagBasic[];
  assigned_to?: TaskAssignedUser | null;
}

export interface TaskAttachment {
  id: string;
  name: string;
  mime_type: string | null;
  size: number | null;
  archived: boolean;
  created_at: string;
  updated_at: string;
  added_at: string;
}

export interface TaskAssignedUser {
  id: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
}

export const TASK_TAG_COLOR = {
  gray: 'gray',
  red: 'red',
  yellow: 'yellow',
  orange: 'orange',
  purple: 'purple',
  blue: 'blue',
  indigo: 'indigo',
  sky: 'sky',
  green: 'green',
  lime: 'lime',
} as const;

export type TaskTagColor = (typeof TASK_TAG_COLOR)[keyof typeof TASK_TAG_COLOR];

export type TaskTagBasic = {
  id: string;
  name: string;
  color: TaskTagColor;
};
