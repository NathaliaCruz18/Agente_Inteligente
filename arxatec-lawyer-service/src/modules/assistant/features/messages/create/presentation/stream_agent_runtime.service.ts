import type { Response } from 'express';

import { sseEvent } from '../../../../../../utils';
import type { PlanSnapshot } from '../../../../../../types';
import { executeAgentTurnWithRuntime } from '../../../../../../infrastructure/agent_runtime';
import type { CreatePayload } from '../domain/create.payload';
import { saveMessageAssistant } from './message_ingest.service';

/**
 * Ejecuta un turno del asistente vía @arxatec/agent-runtime (planificación, tools, RAG proxy).
 * Requiere AGENT_RUNTIME_ENABLED=true.
 */
export async function streamAgentRuntimeTurn(
  data: CreatePayload,
  userId: string,
  workspaceId: string,
  res: Response,
  _plan?: PlanSnapshot,
): Promise<void> {
  if (!res.headersSent) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
  }

  const emit = (event: { event: string; data: string }) => {
    sseEvent(res, event.event, event.data);
  };

  const wordMarker = '__ARXATEC_WORD_CONTEXT__';
  const wordIdx = data.content.indexOf(wordMarker);
  const userMessage = wordIdx >= 0 ? data.content.slice(0, wordIdx).trim() : data.content;
  let wordContext: import('@arxatec/agent-runtime').WordDocumentContext | undefined;

  if (wordIdx >= 0) {
    try {
      const jsonPart = data.content.slice(wordIdx + wordMarker.length).trim();
      const parsed = JSON.parse(jsonPart) as import('@arxatec/agent-runtime').WordDocumentContext;
      if (parsed?.version === '1') {
        wordContext = {
          ...parsed,
          instruction: parsed.instruction || userMessage,
        };
      }
    } catch {
      wordContext = { version: '1', instruction: userMessage };
    }
  }

  const result = await executeAgentTurnWithRuntime(
    {
      workspaceId,
      userId,
      conversationId: data.conversation_id,
      message: userMessage,
      role: data.role === 'client' ? 'client' : 'lawyer',
      caseId: data.case_id,
      wordContext,
    },
    emit,
  );

  if (result.completed && result.finalMessage) {
    await saveMessageAssistant(
      {
        conversation_id: data.conversation_id,
        content: result.finalMessage,
        role: 'assistant',
      },
      workspaceId,
    );
  }
}
