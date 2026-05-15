export type CreateTimelineFormValues = Omit<
  CreateTimelineRequest,
  "case_id" | "participants"
> & {
  participants: string;
};

export interface CreateTimelineRequest {
  case_id: string;
  file_id?: string | null;

  date_iso?: string | null;
  precision?: "day" | "month" | "year" | "unknown";

  title: string;
  description: string;
  participants: string[];

  page?: number | null;
  evidence?: string | null;
}
