import type { LawyerServicePort } from '../contracts';
import type { RuntimeEnv } from '../config';

export function createLawyerServiceHttpAdapter(env: RuntimeEnv): LawyerServicePort {
  const baseUrl = (env.LAWYER_SERVICE_URL ?? '').replace(/\/+$/, '');
  const token = env.LAWYER_SERVICE_INTERNAL_TOKEN;

  return {
    async emitRunEvent(workspaceId, runId, event) {
      if (!baseUrl) return;
      await fetch(`${baseUrl}/api/v1/internal/agent-runs/${workspaceId}/${runId}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(event),
      }).catch(() => undefined);
    },

    async persistAudit(workspaceId, record) {
      if (!baseUrl) return;
      await fetch(`${baseUrl}/api/v1/internal/agent-runs/${workspaceId}/audit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(record),
      }).catch(() => undefined);
    },

    async notifyRunProgress(workspaceId, userId, runId, status) {
      if (!baseUrl) return;
      await fetch(`${baseUrl}/api/v1/internal/agent-runs/${workspaceId}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ userId, runId, status }),
      }).catch(() => undefined);
    },
  };
}
