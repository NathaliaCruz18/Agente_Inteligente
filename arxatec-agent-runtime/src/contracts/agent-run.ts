import { z } from 'zod';

import { WordDocumentContextSchema } from './word-context';
import { LegalPatchBundleSchema } from './legal-patch';

export const JurisdictionGuessSchema = z.object({
  code: z.string(),
  confidence: z.number().min(0).max(1),
});

export const RetrievalHitSchema = z.object({
  collection: z.string(),
  pointId: z.string(),
  score: z.number(),
  title: z.string().optional(),
  citation: z.string().optional(),
  excerpt: z.string().optional(),
});

export const ReasoningStepSchema = z.object({
  id: z.string(),
  label: z.string(),
  detail: z.string().optional(),
  ts: z.string().optional(),
});

export const RiskItemSchema = z.object({
  id: z.string(),
  severity: z.enum(['low', 'medium', 'high']),
  summary: z.string(),
  legalBasis: z.string().optional(),
});

export const ExplainabilityBundleSchema = z.object({
  intent: z.string().optional(),
  taskType: z.string().optional(),
  jurisdiction: JurisdictionGuessSchema.optional(),
  reasoningSteps: z.array(ReasoningStepSchema),
  retrieval: z.array(RetrievalHitSchema),
  risks: z.array(RiskItemSchema),
  confidence: z.number().min(0).max(1).optional(),
});

export const AgentRunStateSchema = z.enum([
  'received',
  'planning',
  'retrieving',
  'reasoning',
  'awaiting_human',
  'applying',
  'completed',
  'failed',
  'cancelled',
]);

export const AgentRunEnvelopeSchema = z.object({
  runId: z.string().uuid(),
  workspaceId: z.string(),
  userId: z.string(),
  state: AgentRunStateSchema,
  context: WordDocumentContextSchema,
  explainability: ExplainabilityBundleSchema.optional(),
  patchPlan: LegalPatchBundleSchema.optional(),
});

export type AgentRunState = z.infer<typeof AgentRunStateSchema>;
export type AgentRunEnvelope = z.infer<typeof AgentRunEnvelopeSchema>;
export type ExplainabilityBundle = z.infer<typeof ExplainabilityBundleSchema>;
export type RetrievalHit = z.infer<typeof RetrievalHitSchema>;
export type ReasoningStep = z.infer<typeof ReasoningStepSchema>;
export type RiskItem = z.infer<typeof RiskItemSchema>;
