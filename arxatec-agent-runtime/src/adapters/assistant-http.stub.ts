import type { AssistantPort } from '../contracts';

export function createAssistantStubAdapter(): AssistantPort {
  return {
    async streamQuery(input) {
      await input.onEvent({ event: 'status', data: 'Motor RAG no configurado — modo stub.' });
      const chunk = 'Respuesta determinista del agent runtime (configure ASSISTANT_API_URL).';
      await input.onEvent({ event: 'message', data: chunk });
      return { fullText: chunk };
    },

    async ingestMessage() {
      return undefined;
    },

    async retrieveAndReason(input) {
      return {
        explainability: {
          intent: input.context.instruction.slice(0, 80),
          reasoningSteps: [],
          retrieval: [],
          risks: [],
          confidence: 0.5,
        },
      };
    },
  };
}
