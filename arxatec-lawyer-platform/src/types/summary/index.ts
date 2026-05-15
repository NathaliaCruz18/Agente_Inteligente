export interface CaseSummary {
  id: string;
  case_id: string;
  workspace_id: string;
  summary: string;
  version: number;
  created_at: Date;
  updated_at: Date;
}

export interface CaseSummaryListItem extends Omit<CaseSummary, "summary"> {
  summary: string;
}
