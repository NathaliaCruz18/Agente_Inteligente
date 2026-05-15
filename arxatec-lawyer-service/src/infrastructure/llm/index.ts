import { GROQ_API_KEY } from '../../config/env';
import { GPT_OSS_120B } from '../../constants/llm';
import { createGroqClient, GroqClient } from './groq';

// Cache para almacenar instancias del cliente (equivalente a lru_cache)
const clientCache = new Map<string, GroqClient>();

const getCacheKey = (model: string, maxTokens: number): string => {
  return `${model}:${maxTokens}`;
};

export const getLlmClient = (model: string = GPT_OSS_120B, maxTokens: number = 300): GroqClient => {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY no configurado');
  }

  const cacheKey = getCacheKey(model, maxTokens);
  const cachedClient = clientCache.get(cacheKey);

  if (cachedClient) {
    return cachedClient;
  }

  const client = createGroqClient({
    apiKey: GROQ_API_KEY,
    model,
    temperature: 0,
    maxTokens,
  });

  clientCache.set(cacheKey, client);
  return client;
};
