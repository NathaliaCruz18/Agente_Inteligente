import type { AgentRunJobPayload } from '../contracts';

export type JobHandler = (payload: AgentRunJobPayload) => Promise<void>;

export interface JobQueue {
  enqueue(name: string, payload: AgentRunJobPayload): Promise<string>;
  registerHandler(name: string, handler: JobHandler): void;
  startWorkers(): void;
  stopWorkers(): Promise<void>;
  getPendingCount(): number;
}
