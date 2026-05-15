import type { AiAction, AiProvider } from '../assistant';

export type AiTokenUsage = {
    provider: AiProvider;
    model: string;
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
};

export type RecordAiUsageInput = {
    workspace_id: string;
    user_id?: string | null;
    credits_limit: number;
    action: AiAction;
    provider: AiProvider;
    model: string;
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
    reference_id?: string | null;
    idempotency_key?: string | null;
};

export type UsageCostBreakdown = {
    provider: AiProvider;
    model: string;
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
    usd_cost: number;
    credits_cost: number;
};