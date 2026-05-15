import { createAssistantStubAdapter } from '../adapters/assistant-http.stub';
import { createLawyerServiceStubAdapter } from '../adapters/lawyer-service.stub';

/** Composición raíz del runtime (Fase 1 — adaptadores stub). */
export function createAgentRuntimeShell() {
  return {
    assistant: createAssistantStubAdapter(),
    lawyerService: createLawyerServiceStubAdapter(),
  };
}

export type AgentRuntimeShell = ReturnType<typeof createAgentRuntimeShell>;
