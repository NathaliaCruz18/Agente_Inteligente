import { RetryExhaustedError } from '../shared';

export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
}

export async function withRetry<T>(
  operation: string,
  fn: () => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  for (let attempt = 1; attempt <= options.maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch {
      if (attempt >= options.maxAttempts) break;
      const delay = Math.min(options.baseDelayMs * 2 ** (attempt - 1), options.maxDelayMs);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new RetryExhaustedError(operation, options.maxAttempts);
}
