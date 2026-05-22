import type { RuntimeEnv } from './env';
import { loadRuntimeEnv } from './env';

export type RuntimeMode = 'in-process' | 'http' | 'standalone-worker';

export interface RuntimeConfig {
  mode: RuntimeMode;
  env: RuntimeEnv;
  /** Habilita workers de cola en el mismo proceso */
  startQueueWorkers: boolean;
  /** Prefijo para namespaces de memoria vectorial */
  memoryNamespace: string;
}

export function createDefaultRuntimeConfig(
  overrides: Partial<RuntimeConfig> & { env?: Partial<RuntimeEnv> } = {},
): RuntimeConfig {
  const baseEnv = loadRuntimeEnv({
    ...process.env,
    ...(overrides.env as Record<string, string | undefined> | undefined),
  });
  return {
    mode: overrides.mode ?? 'in-process',
    env: { ...baseEnv, ...overrides.env },
    startQueueWorkers: overrides.startQueueWorkers ?? true,
    memoryNamespace: overrides.memoryNamespace ?? 'arxatec-legal-agent',
  };
}
