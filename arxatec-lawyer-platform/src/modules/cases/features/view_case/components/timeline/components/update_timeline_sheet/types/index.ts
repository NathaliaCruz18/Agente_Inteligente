import type { CreateTimelineRequest } from "../../create_timeline_sheet/types";

export type UpdateTimelineFormValues = Omit<
  CreateTimelineRequest,
  "case_id" | "participants"
> & {
  participants: string;
};

export interface UpdateTimelineRequest {
  case_timeline_id: string;

  date_iso?: string | null;
  precision?: "day" | "month" | "year" | "unknown";

  title?: string;
  description?: string;
  participants?: string[];

  page?: number | null;
  evidence?: string | null;
}
