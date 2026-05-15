import type { CaseTimeline, Pagination } from "@/types";

interface CaseTimelineWithFile extends CaseTimeline {
  file_name: string;
}
export interface CaseTimelineListResult {
  timeline: CaseTimelineWithFile[];
  pagination: Pagination;
}
