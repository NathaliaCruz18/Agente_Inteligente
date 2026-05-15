import type { z } from 'zod';
import { GetListSchema } from './get_list.schema';
import type { CaseTimeline, PaginationMeta } from '../../../../../../types';

export type GetListPayload = z.infer<typeof GetListSchema>;

interface CaseTimelineWithFile extends CaseTimeline {
  file_name: string;
}

export type CaseTimelineListResponse = {
  timeline: CaseTimelineWithFile[];
  pagination: PaginationMeta;
};
