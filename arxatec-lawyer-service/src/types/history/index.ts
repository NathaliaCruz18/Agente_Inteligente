export interface CaseHistory {
  id: string;
  case_id: string;
  changed_by: string;
  field: string;
  old_value: string;
  new_value: string;
  note: string | null;
  created_at: Date;
}
