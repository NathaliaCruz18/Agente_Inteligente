import { z } from 'zod';

export const ToolContextSchema = z.object({
  workspaceId: z.string(),
  runId: z.string(),
  userId: z.string(),
  conversationId: z.string().optional(),
  caseId: z.string().optional(),
  message: z.string().optional(),
});

export type ToolContext = z.infer<typeof ToolContextSchema>;

export interface ToolDefinition<TInput = unknown, TOutput = unknown> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  execute: (input: TInput, ctx: ToolContext) => Promise<TOutput>;
}
