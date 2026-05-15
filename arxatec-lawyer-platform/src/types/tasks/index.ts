export const TASK_TAG_COLORS = {
  GRAY: "gray",
  RED: "red",
  YELLOW: "yellow",
  ORANGE: "orange",
  PURPLE: "purple",
  BLUE: "blue",
  INDIGO: "indigo",
  SKY: "sky",
  GREEN: "green",
  LIME: "lime",
} as const;

export type TaskTagColor =
  (typeof TASK_TAG_COLORS)[keyof typeof TASK_TAG_COLORS];

export interface TaskAssignee {
  id: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
}

export const TAG_COLOR_OPTIONS = [
  {
    value: TASK_TAG_COLORS.GRAY,
    label: "Gris",
    background: "bg-task-tag-background-gray",
    foreground: "text-task-tag-foreground-gray",
  },
  {
    value: TASK_TAG_COLORS.RED,
    label: "Rojo",
    background: "bg-task-tag-background-red",
    foreground: "text-task-tag-foreground-red",
  },
  {
    value: TASK_TAG_COLORS.YELLOW,
    label: "Amarillo",
    background: "bg-task-tag-background-yellow",
    foreground: "text-task-tag-foreground-yellow",
  },
  {
    value: TASK_TAG_COLORS.ORANGE,
    label: "Naranja",
    background: "bg-task-tag-background-orange",
    foreground: "text-task-tag-foreground-orange",
  },
  {
    value: TASK_TAG_COLORS.PURPLE,
    label: "Morado",
    background: "bg-task-tag-background-purple",
    foreground: "text-task-tag-foreground-purple",
  },
  {
    value: TASK_TAG_COLORS.BLUE,
    label: "Azul",
    background: "bg-task-tag-background-blue",
    foreground: "text-task-tag-foreground-blue",
  },
  {
    value: TASK_TAG_COLORS.INDIGO,
    label: "Indigo",
    background: "bg-task-tag-background-indigo",
    foreground: "text-task-tag-foreground-indigo",
  },
  {
    value: TASK_TAG_COLORS.SKY,
    label: "Celeste",
    background: "bg-task-tag-background-sky",
    foreground: "text-task-tag-foreground-sky",
  },
  {
    value: TASK_TAG_COLORS.GREEN,
    label: "Verde",
    background: "bg-task-tag-background-green",
    foreground: "text-task-tag-foreground-green",
  },
  {
    value: TASK_TAG_COLORS.LIME,
    label: "Lima",
    background: "bg-task-tag-background-lime",
    foreground: "text-task-tag-foreground-lime",
  },
] as const satisfies ReadonlyArray<{
  value: TaskTagColor;
  label: string;
  background: string;
  foreground: string;
}>;

export interface TaskTag {
  id: string;
  name: string;
  color: TaskTagColor;
}

export const TASK_PRIORITIES = {
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
  CRITICAL: "critical",
} as const;

export type TaskPriority =
  (typeof TASK_PRIORITIES)[keyof typeof TASK_PRIORITIES];

export const TaskPriorityLabel = {
  [TASK_PRIORITIES.CRITICAL]: "Crítico",
  [TASK_PRIORITIES.HIGH]: "Alto",
  [TASK_PRIORITIES.MEDIUM]: "Medio",
  [TASK_PRIORITIES.LOW]: "Bajo",
} as const;

export const PRIORITY_COLOR_OPTIONS = [
  {
    value: TASK_PRIORITIES.CRITICAL,
    label: "Crítico",
    background: "bg-task-priority-background-critical",
    foreground: "text-task-priority-foreground-critical",
  },
  {
    value: TASK_PRIORITIES.HIGH,
    label: "Alto",
    background: "bg-task-priority-background-high",
    foreground: "text-task-priority-foreground-high",
  },
  {
    value: TASK_PRIORITIES.MEDIUM,
    label: "Medio",
    background: "bg-task-priority-background-medium",
    foreground: "text-task-priority-foreground-medium",
  },
  {
    value: TASK_PRIORITIES.LOW,
    label: "Bajo",
    background: "bg-task-priority-background-low",
    foreground: "text-task-priority-foreground-low",
  },
];

export interface Task {
  case_id?: string;
  column: {
    id: string;
    position: number;
  };
  created_at: string;
  description?: string;
  due_date: string | null;
  start_date: string | null;
  id: string;
  position: number;
  status: string;
  title: string;
  priority?: TaskPriority | null;
  updated_at: string;
  parent_id?: string | null;
  parent?: { title: string } | null;
  attachments?: TaskAttachment[];
  subtasks?: Task[];
  children_count?: number;
  assigned_to?: TaskAssignee;
  tags?: TaskTag[];
  folder_id?: string;
}

export interface TaskResume {
  id: string;
  title: string;
  description: string | null;
  status: string;
  position: number;
  priority?: TaskPriority | null;
  due_date: string | null;
  start_date: string | null;
  assigned_to?: TaskAssignee;
  tags?: TaskTag[];
}

export interface Column {
  id: string;
  title: string;
  position: number;
  tasks: TaskResume[];
}

export interface Space {
  created_at: string;
  icon: string;
  id: string;
  name: string;
  updated_at: string;
}
export type TaskAttachment = {
  id: string;
  name: string;
  mime_type: string | null;
  size: number | null;
  archived: boolean;
  created_at: string | Date;
  updated_at: string | Date;
  added_at: string | Date;
};
