export type TimelineDatePrecision = "day" | "month" | "year" | "unknown";

export interface CaseTimeline {
  id: string;

  case_id: string;
  workspace_id: string;

  file_id: string | null;
  user_id: string | null;

  date_iso: string | null;
  precision: TimelineDatePrecision;

  title: string;
  description: string;

  participants: string[];

  page: number | null;
  evidence: string | null;

  fingerprint: string;

  created_at: string;
  updated_at: string;
}
