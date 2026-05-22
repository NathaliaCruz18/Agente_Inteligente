import type {
  AssistantPort,
  ExplainabilityBundle,
  LegalPatchBundle,
  SseOutboundEvent,
} from '../contracts';
import type { RuntimeEnv } from '../config';
import { consumeFetchSseStream } from '../streaming/sse-stream-parser';
import { AgentRuntimeError } from '../shared';

export function createAssistantHttpAdapter(env: RuntimeEnv): AssistantPort {
  const baseUrl = (env.ASSISTANT_API_URL ?? '').replace(/\/+$/, '');
  const token = env.ASSISTANT_SYNC_TOKEN;

  return {
    async streamQuery(input) {
      if (!baseUrl) {
        throw new AgentRuntimeError('ASSISTANT_URL_MISSING', 'ASSISTANT_API_URL no configurada');
      }

      const response = await fetch(`${baseUrl}/assistant/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'x-assistant-token': token } : {}),
        },
        body: JSON.stringify({
          question: input.question,
          conversation_id: input.conversationId,
          workspace_id: input.workspaceId,
          case_id: input.caseId,
          lawyer: input.lawyer,
          case_detail: input.caseDetail,
          provider: input.provider,
          model: input.model,
        }),
        signal: input.signal,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new AgentRuntimeError('ASSISTANT_QUERY_FAILED', text, response.status);
      }

      if (!response.body) {
        throw new AgentRuntimeError('ASSISTANT_STREAM_EMPTY', 'Sin cuerpo SSE');
      }

      let fullText = '';
      let references: unknown;

      await consumeFetchSseStream(response.body, async (event: SseOutboundEvent) => {
        if (event.event === 'message') fullText += event.data;
        if (event.event === 'search_legal_documents') references = event.data;
        await input.onEvent(event);
      });

      return { fullText, references };
    },

    async ingestMessage(input) {
      if (!baseUrl) return;
      await fetch(`${baseUrl}/messages/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'x-assistant-token': token } : {}),
        },
        body: JSON.stringify({
          workspace_id: input.workspaceId,
          conversation_id: input.conversationId,
          message_id: input.messageId,
          content: input.content,
        }),
      });
    },

    async retrieveAndReason(input) {
      const question = input.context.instruction;
      const hits: ExplainabilityBundle = {
        reasoningSteps: [],
        retrieval: [],
        risks: [],
        confidence: 0.7,
      };

      let patchPlan: LegalPatchBundle | undefined;

      await this.streamQuery({
        workspaceId: input.workspaceId,
        conversationId: input.context.instruction.slice(0, 32),
        question,
        caseId: input.caseId,
        onEvent: (ev) => {
          if (ev.event === 'search_legal_documents') {
            hits.retrieval?.push({
              collection: 'legal_documents',
              pointId: 'lightrag',
              score: 1,
              excerpt: ev.data.slice(0, 300),
            });
          }
        },
      });

      return { explainability: hits, patchPlan };
    },
  };
}
