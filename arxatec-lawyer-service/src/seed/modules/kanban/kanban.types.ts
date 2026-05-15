export interface CreateSpaceInput {
  name: string;
  icon: string;
  workspace_id: string;
}

export interface CreateTaskColumnInput {
  title: string;
  position: number;
  space_id: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  position: number;
  start_date?: Date | null;
  due_date?: Date | null;
  column_id: string;
  case_id?: string | null;
}
