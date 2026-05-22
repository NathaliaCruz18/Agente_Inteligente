import type { LawyerServicePort } from '../contracts';
import type { EventBus } from '../events';
import { createDomainEvent } from '../events';

export class AuditLogger {
  constructor(
    private readonly lawyerService: LawyerServicePort,
    private readonly eventBus: EventBus,
  ) {}

  async record(input: {
    workspaceId: string;
    runId: string;
    userId: string;
    action: string;
    payload?: Record<string, unknown>;
  }): Promise<void> {
    const record = {
      ...input,
      timestamp: new Date().toISOString(),
    };
    await this.eventBus.publish(
      createDomainEvent('memory.stored', input.workspaceId, input.runId, record),
    );
    await this.lawyerService.persistAudit(input.workspaceId, record);
  }
}
