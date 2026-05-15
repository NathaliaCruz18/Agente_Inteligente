import { z } from 'zod';

export const PatchOperationTypeSchema = z.enum([
  'replace_range',
  'insert_after',
  'insert_before',
  'delete_range',
  'add_comment',
  'highlight_risk',
  'suggest_clause',
  'modify_heading',
  'update_definition',
  'rewrite_section',
]);

export const RangeRefSchema = z.object({
  rangeId: z.string().min(1),
  paragraphIndex: z.number().int().nonnegative().optional(),
  startOffset: z.number().int().nonnegative().optional(),
  endOffset: z.number().int().nonnegative().optional(),
});

export const LegalPatchOperationSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('replace_range'),
    range: RangeRefSchema,
    newText: z.string(),
  }),
  z.object({
    type: z.literal('insert_after'),
    range: RangeRefSchema,
    newText: z.string(),
  }),
  z.object({
    type: z.literal('insert_before'),
    range: RangeRefSchema,
    newText: z.string(),
  }),
  z.object({ type: z.literal('delete_range'), range: RangeRefSchema }),
  z.object({
    type: z.literal('add_comment'),
    range: RangeRefSchema,
    commentText: z.string(),
  }),
  z.object({
    type: z.literal('highlight_risk'),
    range: RangeRefSchema,
    riskId: z.string(),
  }),
  z.object({
    type: z.literal('suggest_clause'),
    anchorRange: RangeRefSchema,
    clauseText: z.string(),
  }),
  z.object({
    type: z.literal('modify_heading'),
    range: RangeRefSchema,
    newHeadingText: z.string(),
  }),
  z.object({
    type: z.literal('update_definition'),
    term: z.string(),
    newDefinitionText: z.string(),
  }),
  z.object({
    type: z.literal('rewrite_section'),
    sectionId: z.string(),
    newText: z.string(),
  }),
]);

export const LegalPatchBundleSchema = z.object({
  version: z.literal('1'),
  operations: z.array(LegalPatchOperationSchema),
});

export type PatchOperationType = z.infer<typeof PatchOperationTypeSchema>;
export type LegalPatchOperation = z.infer<typeof LegalPatchOperationSchema>;
export type LegalPatchBundle = z.infer<typeof LegalPatchBundleSchema>;
