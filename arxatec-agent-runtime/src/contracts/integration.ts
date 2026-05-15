import type { AgentRunEnvelope, ExplainabilityBundle } from './agent-run';
import type { WordDocumentContext } from './word-context';
import type { LegalPatchBundle } from './legal-patch';

/** Puerto hacia `arxatec-lawyer-service` (HTTP, colas, sockets) — implementación en Fase 2. */
export interface LawyerServicePort {
  emitRunEvent(workspaceId: string, runId: string, event: unknown): Promise<void>;
  persistAudit(workspaceId: string, record: unknown): Promise<void>;
}

/** Puerto hacia `arxatec-lawyer-assistant` (retrieval, reasoning) — implementación en Fase 4. */
export interface AssistantPort {
  retrieveAndReason(input: {
    workspaceId: string;
    context: WordDocumentContext;
    runId: string;
  }): Promise<{ explainability: ExplainabilityBundle; patchPlan?: LegalPatchBundle }>;
}

/** Contrato de evento SSE hacia clientes (alineado a `sseEvent` en lawyer-service). */
export type SseOutboundEvent =
  | { event: 'message'; data: string }
  | { event: 'status'; data: string }
  | { event: 'search_legal_documents'; data: string }
  | { event: 'usage'; data: string }
  | { event: 'done'; data: string }
  | { event: 'agent_decision_graph'; data: string }
  | { event: 'agent_patch_plan'; data: string };

/** Datos mínimos para un job BullMQ de run (extensible). */
export interface AgentRunJobPayload {
  runId: string;
  workspaceId: string;
  userId: string;
  context: WordDocumentContext;
}

export type { AgentRunEnvelope, ExplainabilityBundle, WordDocumentContext, LegalPatchBundle };
