import { AI_PROVIDER, type AiProvider } from '../../types/assistant';
import type { AiTokenUsage, UsageCostBreakdown } from '../../types/ai_pricing';
import {
  COHERE_EMBED_V4_0,
  GPT_OSS_120B,
  GROQ_LLAMA_3_1_8B_INSTANT,
  GROQ_LLAMA_3_3_70B_VERSATILE,
  GROQ_LLAMA_4_SCOUT,
  GROQ_QWEN3_32B,
} from '../../constants/llm';

type ModelPricing = {
  provider: AiProvider;
  model: string;
  input_usd_per_1m_tokens: number;
  output_usd_per_1m_tokens: number;
};

const TOKENS_PER_MILLION = 1_000_000;

export const CREDITS_PER_USD = 1000;
export const USD_PER_CREDIT = 1 / CREDITS_PER_USD;
export const DEFAULT_CREDIT_TOLERANCE = 0.000001;

export const PRICING_TABLE: readonly ModelPricing[] = [
  {
    provider: AI_PROVIDER.GROQ,
    model: GROQ_LLAMA_3_3_70B_VERSATILE,
    input_usd_per_1m_tokens: 0.59,
    output_usd_per_1m_tokens: 0.79,
  },
  {
    provider: AI_PROVIDER.GROQ,
    model: GROQ_LLAMA_3_1_8B_INSTANT,
    input_usd_per_1m_tokens: 0.05,
    output_usd_per_1m_tokens: 0.08,
  },
  {
    provider: AI_PROVIDER.GROQ,
    model: GPT_OSS_120B,
    input_usd_per_1m_tokens: 0.15,
    output_usd_per_1m_tokens: 0.6,
  },
  {
    provider: AI_PROVIDER.GROQ,
    model: GROQ_QWEN3_32B,
    input_usd_per_1m_tokens: 0.29,
    output_usd_per_1m_tokens: 0.59,
  },
  {
    provider: AI_PROVIDER.GROQ,
    model: GROQ_LLAMA_4_SCOUT,
    input_usd_per_1m_tokens: 0.11,
    output_usd_per_1m_tokens: 0.34,
  },
  {
    provider: AI_PROVIDER.COHERE,
    model: COHERE_EMBED_V4_0,
    input_usd_per_1m_tokens: 0.12,
    output_usd_per_1m_tokens: 0,
  },
];

function roundTo(value: number, decimals: number): number {
  return Number(value.toFixed(decimals));
}

export function usdToCredits(usd: number): number {
  if (usd <= 0) return 0;

  const credits = usd / USD_PER_CREDIT;
  return Math.max(roundTo(credits, 6), DEFAULT_CREDIT_TOLERANCE);
}

export function findModelPricing(provider: AiProvider, model: string): ModelPricing {
  const pricing = PRICING_TABLE.find((item) => item.provider === provider && item.model === model);

  if (!pricing) {
    throw new Error(`Pricing not found for ${provider}:${model}`);
  }

  return pricing;
}

export function calculateUsageCost(usage: AiTokenUsage): UsageCostBreakdown {
  const pricing = findModelPricing(usage.provider, usage.model);

  const inputTokens = usage.input_tokens;
  const outputTokens = usage.output_tokens;
  const totalTokens = usage.total_tokens;
  const computedTotalTokens = inputTokens + outputTokens;

  if (inputTokens < 0 || outputTokens < 0 || totalTokens < 0) {
    throw new Error(`Negative token usage is not allowed for ${usage.provider}:${usage.model}`);
  }

  if (totalTokens !== computedTotalTokens) {
    throw new Error(`Invalid token usage total for ${usage.provider}:${usage.model}`);
  }

  if (totalTokens === 0) {
    throw new Error(`Empty token usage for ${usage.provider}:${usage.model}`);
  }

  const inputUsd = (inputTokens / TOKENS_PER_MILLION) * pricing.input_usd_per_1m_tokens;

  const outputUsd = (outputTokens / TOKENS_PER_MILLION) * pricing.output_usd_per_1m_tokens;

  const usdCost = roundTo(inputUsd + outputUsd, 12);
  const creditsCost = usdToCredits(usdCost);

  return {
    provider: usage.provider,
    model: usage.model,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    total_tokens: totalTokens,
    usd_cost: usdCost,
    credits_cost: creditsCost,
  };
}
