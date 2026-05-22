import type { AgentTurnInput, AgentTurnResult } from './agent-turn';
import type { AgentRunEnvelope, ExplainabilityBundle } from './agent-run';
import type { WordDocumentContext } from './word-context';
import type { LegalPatchBundle } from './legal-patch';
import type { PersistencePort } from './persistence';
import type { SseOutboundEvent } from './sse-events';

export type { SseOutboundEvent } from './sse-events';

/** Puerto hacia `arxatec-lawyer-service` (eventos, auditoría, HTTP interno). */
export interface LawyerServicePort {
  emitRunEvent(workspaceId: string, runId: string, event: unknown): Promise<void>;
  persistAudit(workspaceId: string, record: unknown): Promise<void>;
  notifyRunProgress?(
    workspaceId: string,
    userId: string,
    runId: string,
    status: string,
  ): Promise<void>;
}

/** Puerto hacia `arxatec-lawyer-assistant` (RAG, query SSE). */
export interface AssistantPort {
  streamQuery(input: {
    workspaceId: string;
    conversationId: string;
    question: string;
    caseId?: string;
    lawyer?: Record<string, unknown>;
    caseDetail?: Record<string, unknown>;
    provider?: string;
    model?: string;
    onEvent: (event: SseOutboundEvent) => void | Promise<void>;
    signal?: AbortSignal;
  }): Promise<{ fullText: string; references?: unknown }>;

  ingestMessage(input: {
    workspaceId: string;
    conversationId: string;
    messageId: string;
    content: string;
  }): Promise<void>;

  retrieveAndReason(input: {
    workspaceId: string;
    context: WordDocumentContext;
    runId: string;
    caseId?: string;
  }): Promise<{ explainability: ExplainabilityBundle; patchPlan?: LegalPatchBundle }>;
}

/** Emisor SSE hacia clientes (Word / platform). */
export type SseEmitter = (event: SseOutboundEvent) => void | Promise<void>;

/** Ejecutor de turno conversacional autónomo. */
export interface AgentTurnExecutor {
  executeTurn(input: AgentTurnInput, emit: SseEmitter, signal?: AbortSignal): Promise<AgentTurnResult>;
}

/** Datos mínimos para un job de cola de run. */
export interface AgentRunJobPayload {
  runId: string;
  workspaceId: string;
  userId: string;
  context: WordDocumentContext;
  turn?: AgentTurnInput;
}

export type { AgentRunEnvelope, ExplainabilityBundle, WordDocumentContext, LegalPatchBundle };
export type { PersistencePort, AgentTurnInput, AgentTurnResult };
