export const AGENT_SOCKET_EVENTS = {
  RUN_PROGRESS: 'agent_run_progress',
  RUN_COMPLETED: 'agent_run_completed',
  RUN_FAILED: 'agent_run_failed',
} as const;

export interface AgentRunProgressPayload {
  workspaceId: string;
  runId: string;
  status: string;
  percent?: number;
}
