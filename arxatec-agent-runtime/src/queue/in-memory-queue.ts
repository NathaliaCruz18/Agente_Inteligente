import type { AgentRunJobPayload } from '../contracts';
import type { JobHandler, JobQueue } from './job-queue';

interface QueuedJob {
  id: string;
  name: string;
  payload: AgentRunJobPayload;
}

export class InMemoryJobQueue implements JobQueue {
  private readonly handlers = new Map<string, JobHandler>();
  private readonly pending: QueuedJob[] = [];
  private active = 0;
  private running = false;
  private readonly concurrency: number;

  constructor(concurrency: number) {
    this.concurrency = concurrency;
  }

  async enqueue(name: string, payload: AgentRunJobPayload): Promise<string> {
    const id = `job-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    this.pending.push({ id, name, payload });
    void this.pump();
    return id;
  }

  registerHandler(name: string, handler: JobHandler): void {
    this.handlers.set(name, handler);
  }

  startWorkers(): void {
    this.running = true;
    void this.pump();
  }

  async stopWorkers(): Promise<void> {
    this.running = false;
    while (this.active > 0) {
      await new Promise((r) => setTimeout(r, 50));
    }
  }

  getPendingCount(): number {
    return this.pending.length + this.active;
  }

  private async pump(): Promise<void> {
    if (!this.running) return;
    while (this.active < this.concurrency && this.pending.length > 0) {
      const job = this.pending.shift();
      if (!job) break;
      const handler = this.handlers.get(job.name);
      if (!handler) continue;
      this.active += 1;
      void handler(job.payload)
        .catch(() => undefined)
        .finally(() => {
          this.active -= 1;
          void this.pump();
        });
    }
  }
}
