import { z } from 'zod';

export const PatchCitationSchema = z.object({
  label: z.string(),
  ref: z.string().optional(),
  type: z.enum(['normative', 'jurisprudence', 'doctrine', 'case', 'template']).optional(),
});

export const LegalPatchCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(['insert', 'delete', 'replace', 'modify']),
  rangeId: z.string(),
  paragraphIndex: z.number().int().nonnegative().optional(),
  originalText: z.string().optional(),
  proposedText: z.string().optional(),
  legalBasis: z.string().optional(),
  citations: z.array(PatchCitationSchema).optional(),
  reasoning: z.string().optional(),
  status: z.enum(['pending', 'accepted', 'rejected']).default('pending'),
});

export type LegalPatchCard = z.infer<typeof LegalPatchCardSchema>;

export const LegalPatchPlanSchema = z.object({
  version: z.literal('1'),
  cards: z.array(LegalPatchCardSchema),
  summary: z
    .object({
      changes: z.array(z.string()).optional(),
      sources: z.array(z.string()).optional(),
      pendingActions: z.array(z.string()).optional(),
    })
    .optional(),
});

export type LegalPatchPlan = z.infer<typeof LegalPatchPlanSchema>;
