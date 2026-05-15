export type TimelineDatePrecision = 'day' | 'month' | 'year' | 'unknown';

export type CaseTimeline = {
  id: string;

  case_id: string;
  workspace_id: string;

  file_id: string | null;

  date_iso: string | null;
  precision: TimelineDatePrecision;

  title: string;
  description: string;

  participants: string[];

  page: number | null;
  evidence: string | null;

  fingerprint: string;

  created_at: Date;
  updated_at: Date;
};

export const caseTimelineSelect = {
  id: true,
  case_id: true,
  workspace_id: true,
  file_id: true,
  date_iso: true,
  precision: true,
  title: true,
  description: true,
  participants: true,
  page: true,
  evidence: true,
  fingerprint: true,
  created_at: true,
  updated_at: true,
} as const;
