export type CaseSummary = {
  id: string;
  case_id: string;
  workspace_id: string;
  summary: string;
  version: number;
  created_at: Date;
  updated_at: Date;
};

export type CaseSummaryListItem = Omit<CaseSummary, 'summary'>;
