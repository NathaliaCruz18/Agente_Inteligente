import type { AssistantPort } from '../contracts/integration';

/** Adaptador stub — sustituir por cliente HTTP real al assistant en Fase 4. */
export const createAssistantStubAdapter = (): AssistantPort => ({
  async retrieveAndReason() {
    throw new Error('AssistantPort no implementado (Fase 4)');
  },
});
