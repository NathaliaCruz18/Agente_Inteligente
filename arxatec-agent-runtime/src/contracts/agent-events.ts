import { z } from 'zod';

import { LegalPatchCardSchema } from './legal-patch-ui';

export const TimelineStepStatusSchema = z.enum(['pending', 'running', 'done', 'waiting', 'error']);

export const AgentTimelineStepSchema = z.object({
  id: z.string(),
  label: z.string(),
  status: TimelineStepStatusSchema,
  detail: z.string().optional(),
});

export const AgentExecutionSummarySchema = z.object({
  changes: z.array(z.string()),
  sources: z.array(z.string()),
  pendingActions: z.array(z.string()),
});

export type AgentTimelineStep = z.infer<typeof AgentTimelineStepSchema>;
export type AgentExecutionSummary = z.infer<typeof AgentExecutionSummarySchema>;

export { LegalPatchCardSchema };
export type { LegalPatchCard } from './legal-patch-ui';
