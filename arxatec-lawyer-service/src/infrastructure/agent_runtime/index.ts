/**
 * Puente hacia @arxatec/agent-runtime.
 * Activar con AGENT_RUNTIME_ENABLED=true para orquestación autónoma en lugar de
 * fetch directo a /assistant/query.
 */
import { bootstrapAgentRuntime, type AgentRuntime, type AgentTurnInput, type SseOutboundEvent } from '@arxatec/agent-runtime';

let singleton: AgentRuntime | null = null;

export function isAgentRuntimeEnabled(): boolean {
  return process.env.AGENT_RUNTIME_ENABLED === 'true';
}

export function getAgentRuntime(): AgentRuntime {
  if (!singleton) {
    singleton = bootstrapAgentRuntime({
      config: {
        mode: 'in-process',
        startQueueWorkers: false,
      },
    });
  }
  return singleton;
}

export async function executeAgentTurnWithRuntime(
  input: AgentTurnInput,
  onSse: (event: SseOutboundEvent) => void | Promise<void>,
  signal?: AbortSignal,
): Promise<{ runId: string; finalMessage: string; completed: boolean }> {
  const runtime = getAgentRuntime();
  return runtime.executeTurn(input, onSse, signal);
}
