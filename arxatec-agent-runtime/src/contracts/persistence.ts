import type { ExplainabilityBundle } from './agent-run';

/** Puerto de persistencia — implementado por lawyer-service vía Prisma. */
export interface PersistencePort {
  saveUserMessage(input: {
    workspaceId: string;
    conversationId: string;
    content: string;
    role: 'lawyer' | 'client';
    caseId?: string;
  }): Promise<{ messageId: string }>;

  saveAssistantMessage(input: {
    workspaceId: string;
    conversationId: string;
    content: string;
    references?: Array<{ file_key?: string | null; title_reference?: string | null }>;
  }): Promise<{ messageId: string }>;

  getConversationMessageCount(workspaceId: string, conversationId: string): Promise<number>;

  loadCaseContext(workspaceId: string, caseId: string): Promise<Record<string, unknown> | null>;

  recordAiUsage(input: {
    workspaceId: string;
    runId: string;
    provider: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
  }): Promise<void>;

  persistRunEnvelope(workspaceId: string, envelope: unknown): Promise<void>;

  persistExplainability(
    workspaceId: string,
    runId: string,
    bundle: ExplainabilityBundle,
  ): Promise<void>;
}
