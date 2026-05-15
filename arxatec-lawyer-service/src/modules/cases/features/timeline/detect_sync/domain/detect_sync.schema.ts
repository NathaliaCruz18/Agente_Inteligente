import { z } from 'zod';
import { CASE_TIMELINE_MESSAGES } from '../../../../../../constants';

const PrecisionEnum = z.enum(['day', 'month', 'year', 'unknown']);

const AssistantTimelineEventSchema = z.object({
  date_iso: z.string().max(10).optional().nullable(),
  precision: PrecisionEnum.default('unknown'),

  title: z.string().min(4).max(120),
  description: z.string().min(1),

  participants: z.array(z.string()).default([]),

  page: z.number().int().optional().nullable(),
  evidence: z.string().max(280).optional().nullable(),

  fingerprint: z.string().length(40),
});

export const DetectSyncTimelineSchema = z.object({
  case_id: z.string().uuid(CASE_TIMELINE_MESSAGES.CASE_ID_INVALID_FORMAT),

  file_id: z.string().uuid(CASE_TIMELINE_MESSAGES.FILE_ID_INVALID_FORMAT).optional(),

  events: z.array(AssistantTimelineEventSchema).default([]),
});

export type DetectSyncTimelineSchemaType = z.infer<typeof DetectSyncTimelineSchema>;
