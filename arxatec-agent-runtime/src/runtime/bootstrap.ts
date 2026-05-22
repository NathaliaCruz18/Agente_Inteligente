import type { AssistantPort, LawyerServicePort, PersistencePort } from '../contracts';
import { createDefaultRuntimeConfig, type RuntimeConfig } from '../config';
import { buildRuntimeContainer, type RuntimeDependencies } from '../di/container';
import {
  createAssistantHttpAdapter,
  createAssistantStubAdapter,
  createLawyerServiceHttpAdapter,
} from '../adapters';
import { registerAgentRunWorker, AGENT_RUN_JOB } from '../queue';
import type { AgentRunJobPayload } from '../contracts';

export interface BootstrapAgentRuntimeOptions {
  config?: Partial<RuntimeConfig>;
  lawyerService?: LawyerServicePort;
  assistant?: AssistantPort;
  persistence?: PersistencePort;
}

export interface AgentRuntime {
  deps: RuntimeDependencies;
  executeTurn: RuntimeDependencies['orchestrator']['executeTurn'];
  enqueueRun: (payload: AgentRunJobPayload) => Promise<string>;
  shutdown: () => Promise<void>;
}

export function bootstrapAgentRuntime(options: BootstrapAgentRuntimeOptions = {}): AgentRuntime {
  const config = createDefaultRuntimeConfig({
    ...options.config,
    env: options.config?.env,
  });

  const lawyerService =
    options.lawyerService ??
    (config.mode === 'http'
      ? createLawyerServiceHttpAdapter(config.env)
      : createLawyerServiceHttpAdapter(config.env));

  const assistant =
    options.assistant ??
    (config.env.ASSISTANT_API_URL
      ? createAssistantHttpAdapter(config.env)
      : createAssistantStubAdapter());

  const deps = buildRuntimeContainer({
    config,
    lawyerService,
    assistant,
    persistence: options.persistence,
  });

  registerAgentRunWorker(deps.queue, deps.orchestrator);

  if (config.startQueueWorkers) {
    deps.queue.startWorkers();
  }

  return {
    deps,
    executeTurn: (input, emit, signal) => deps.orchestrator.executeTurn(input, emit, signal),
    enqueueRun: (payload) => deps.queue.enqueue(AGENT_RUN_JOB, payload),
    shutdown: async () => {
      await deps.queue.stopWorkers();
    },
  };
}
