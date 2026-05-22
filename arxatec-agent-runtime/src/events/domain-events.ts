import type { RunId, WorkspaceId } from '../shared';

export type DomainEventType =
  | 'run.received'
  | 'run.planning'
  | 'run.retrieving'
  | 'run.reasoning'
  | 'run.tool_called'
  | 'run.reflecting'
  | 'run.awaiting_human'
  | 'run.completed'
  | 'run.failed'
  | 'run.cancelled'
  | 'memory.stored'
  | 'workflow.started'
  | 'workflow.completed';

export interface DomainEvent<TPayload = Record<string, unknown>> {
  id: string;
  type: DomainEventType;
  workspaceId: WorkspaceId;
  runId: RunId;
  timestamp: string;
  payload: TPayload;
}

export function createDomainEvent<TPayload>(
  type: DomainEventType,
  workspaceId: WorkspaceId,
  runId: RunId,
  payload: TPayload,
): DomainEvent<TPayload> {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    type,
    workspaceId,
    runId,
    timestamp: new Date().toISOString(),
    payload,
  };
}
