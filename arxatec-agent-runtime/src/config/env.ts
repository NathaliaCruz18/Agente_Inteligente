import { z } from 'zod';

const RuntimeEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().optional(),
  OPENAI_CHAT_MODEL: z.string().default('gpt-4o-mini'),
  OPENAI_EMBEDDING_MODEL: z.string().default('text-embedding-3-small'),
  ASSISTANT_API_URL: z
    .preprocess((v) => (v === '' || v === undefined ? undefined : v), z.string().url().optional()),
  ASSISTANT_SYNC_TOKEN: z.string().optional(),
  LAWYER_SERVICE_URL: z.string().url().optional(),
  LAWYER_SERVICE_INTERNAL_TOKEN: z.string().optional(),
  RUNTIME_QUEUE_CONCURRENCY: z.coerce.number().int().positive().default(4),
  RUNTIME_MAX_REASONING_ITERATIONS: z.coerce.number().int().positive().default(5),
  RUNTIME_MAX_RETRY_ATTEMPTS: z.coerce.number().int().positive().default(3),
  RUNTIME_REFLECTION_ENABLED: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
  RUNTIME_VECTOR_MEMORY_DIM: z.coerce.number().int().positive().default(1536),
  RUNTIME_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type RuntimeEnv = z.infer<typeof RuntimeEnvSchema>;

export function loadRuntimeEnv(source: Record<string, string | undefined> = process.env): RuntimeEnv {
  return RuntimeEnvSchema.parse(source);
}
