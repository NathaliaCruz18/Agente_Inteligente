import { z } from 'zod';

import { WordDocumentContextSchema } from './word-context';

export const AgentTurnInputSchema = z.object({
  runId: z.string().uuid().optional(),
  workspaceId: z.string().min(1),
  userId: z.string().min(1),
  conversationId: z.string().min(1),
  message: z.string().min(1).max(10000),
  caseId: z.string().optional(),
  role: z.enum(['lawyer', 'client']).default('lawyer'),
  wordContext: WordDocumentContextSchema.optional(),
  existingFileIds: z.array(z.string()).optional(),
  workflowId: z.string().optional(),
});

export type AgentTurnInput = z.infer<typeof AgentTurnInputSchema>;

export const AgentTurnResultSchema = z.object({
  runId: z.string(),
  finalMessage: z.string(),
  completed: z.boolean(),
});

export type AgentTurnResult = z.infer<typeof AgentTurnResultSchema>;
