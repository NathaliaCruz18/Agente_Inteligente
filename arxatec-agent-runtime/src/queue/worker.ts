import type { AgentOrchestrator } from '../orchestration/agent-orchestrator';
import type { JobQueue } from './job-queue';
import type { AgentRunJobPayload } from '../contracts';

export const AGENT_RUN_JOB = 'agent.run';

export function registerAgentRunWorker(
  queue: JobQueue,
  orchestrator: AgentOrchestrator,
): void {
  queue.registerHandler(AGENT_RUN_JOB, async (payload: AgentRunJobPayload) => {
    if (!payload.turn) return;
    await orchestrator.executeTurn(payload.turn, () => undefined);
  });
}
