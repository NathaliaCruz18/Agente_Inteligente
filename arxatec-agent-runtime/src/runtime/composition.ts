import { bootstrapAgentRuntime, type AgentRuntime, type BootstrapAgentRuntimeOptions } from './bootstrap';

/** @deprecated Use `bootstrapAgentRuntime` — mantiene compatibilidad Fase 1. */
export function createAgentRuntimeShell(options?: BootstrapAgentRuntimeOptions): AgentRuntime {
  return bootstrapAgentRuntime(options);
}

export type AgentRuntimeShell = AgentRuntime;
