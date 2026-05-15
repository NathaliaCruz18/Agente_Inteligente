import { z } from 'zod';

export const EditorAiSchema = z.object({
  mode: z.enum(['edit', 'generate', 'chat']),
  content: z.string(),
  prompt: z.string().min(1, 'La instrucción de la IA es requerida'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      }),
    )
    .optional(),
  context: z
    .object({
      parentNode: z.string().optional(),
      isInline: z.boolean().optional(),
      selectionRange: z
        .object({
          from: z.number(),
          to: z.number(),
        })
        .optional(),
    })
    .optional(),
  case_id: z.string().uuid().optional().nullable(),
  conversation_id: z.string().uuid().optional().nullable(),
});

export type EditorAiSchemaType = z.infer<typeof EditorAiSchema>;
